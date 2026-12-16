/// <reference types="node" />
/**
 * Cut one clip per motif from a track's YouTube source and upload them to R2.
 * Each clip is the motif's earliest timestamp on the track, capped at 20
 * seconds. The track's YouTube link and each motif's `clip` path are then
 * written to its YAML file.
 *
 * Clips are kept locally in `.snippets/`, which mirrors the bucket. The full
 * source audio is downloaded to a temporary folder and deleted afterwards.
 *
 * Needs `yt-dlp`, `ffmpeg` and `deno` on PATH (all in the dev shell), and
 * `wrangler login` for uploading.
 *
 * Usage: pnpm data:clips:cut <track-slug> <youtube-url> [--dry-run]
 *   --dry-run  cut the clips locally and show the YAML diff, but upload and
 *              write nothing
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs, styleText } from "node:util";
import { Track, TrackTimestamp } from "#/lib/types/data/track";
import { z } from "zod";
import { loadTracks, rel, root } from "./lib/data.ts";
import {
    addEntry,
    changed,
    current,
    diff,
    entries,
    openTrack,
    save,
    updateEntry
} from "./lib/track-doc.ts";

const BUCKET = "orchestrios-snippets";
const CACHE_CONTROL = "public, max-age=86400";
const LOCAL_DIR = join(root, ".snippets");
const POINT_LENGTH = 15;
const MAX_LENGTH = 20;
const FADE_IN = 0.15;
const FADE_OUT = 0.4;

class Abort extends Error {}

function fail(message: string): never {
    throw new Abort(message);
}

const main = () => {
    const { positionals, values } = parseArgs({
        allowPositionals: true,
        options: { "dry-run": { type: "boolean", default: false } }
    });
    const [trackSlug, url] = positionals;
    const dryRun = values["dry-run"];
    if (!trackSlug || !url) {
        fail(
            "Usage: pnpm data:clips:cut <track-slug> <youtube-url> [--dry-run]"
        );
    }

    const videoId =
        /(?:[?&]v=|youtu\.be\/|\/shorts\/)([\w-]{11})(?![\w-])/.exec(
            url
        )?.[1] ?? fail(`Couldn't find a video ID in ${url}`);
    const youtubeUrl = `https://www.youtube.com/watch?v=${videoId}`;

    const track =
        loadTracks().find((t) => t.slug === trackSlug) ??
        fail(`No track with slug "${trackSlug}".`);

    for (const [tool, flag] of [
        ["yt-dlp", "--version"],
        ["ffmpeg", "-version"],
        ["ffprobe", "-version"]
    ]) {
        try {
            execFileSync(tool, [flag], { stdio: "ignore" });
        } catch {
            fail(
                `Couldn't run ${tool}. Is the dev shell (shell.nix) active? Try \`${tool} ${flag}\` to see why.`
            );
        }
    }

    const td = openTrack(track.path);
    const motifs = entries(td, "motifs");
    if (motifs.length === 0) fail(`${track.title} has no motifs to cut.`);

    const keyOf = (motifSlug: string) => `clips/${trackSlug}/${motifSlug}.webm`;

    const work = mkdtempSync(join(tmpdir(), "orchestrios-"));
    try {
        console.log(`Downloading ${youtubeUrl}`);
        try {
            execFileSync(
                "yt-dlp",
                [
                    "--quiet",
                    "--no-warnings",
                    "--no-playlist",
                    "--format",
                    "251/bestaudio",
                    "--output",
                    join(work, "source.%(ext)s"),
                    youtubeUrl
                ],
                { stdio: "inherit" }
            );
        } catch {
            fail(
                "yt-dlp couldn't download the source (its error is above). A 403 usually means yt-dlp is out of date: run `nix flake update nixpkgs`."
            );
        }
        const source = join(work, readdirSync(work)[0]);
        const duration = Number(
            execFileSync(
                "ffprobe",
                [
                    "-v",
                    "error",
                    "-show_entries",
                    "format=duration",
                    "-of",
                    "csv=p=0",
                    source
                ],
                { encoding: "utf8" }
            )
        );

        rmSync(join(LOCAL_DIR, "clips", trackSlug), {
            recursive: true,
            force: true
        });
        mkdirSync(join(LOCAL_DIR, "clips", trackSlug), { recursive: true });

        const cut: Array<{ index: number; key: string }> = [];
        motifs.forEach((motif, index) => {
            const motifSlug = String(motif.motifSlug);
            const at = z.array(TrackTimestamp).parse(motif.at);
            const first = at.reduce((a, b) => (b.start < a.start ? b : a));
            const start = first.start;
            const end = Math.min(
                first.end ?? start + POINT_LENGTH,
                start + MAX_LENGTH,
                duration
            );
            if (end <= start) {
                console.warn(
                    styleText(
                        "yellow",
                        `Skipping ${motifSlug}: starts at ${start}s, but the source is only ${duration.toFixed(1)}s long.`
                    )
                );
                return;
            }

            const length = end - start;
            // No fade where the clip starts or ends with the track itself, so an
            // opening attack or a natural ending is kept as is.
            const fades = [
                start > 0 && `afade=t=in:d=${FADE_IN}`,
                end < duration - 0.05 &&
                    `afade=t=out:st=${(length - FADE_OUT).toFixed(3)}:d=${FADE_OUT}`
            ].filter(Boolean);

            const key = keyOf(motifSlug);
            execFileSync("ffmpeg", [
                "-v",
                "error",
                "-y",
                "-ss",
                String(start),
                "-to",
                String(end),
                "-i",
                source,
                "-vn",
                "-map_metadata",
                "-1",
                ...(fades.length ? ["-af", fades.join(",")] : []),
                "-c:a",
                "libopus",
                "-b:a",
                "96k",
                join(LOCAL_DIR, key)
            ]);
            console.log(`Cut ${key} (${start}s–${end}s)`);
            cut.push({ index, key });
        });

        if (!dryRun) {
            const wrangler = join(root, "node_modules/.bin/wrangler");
            for (const { key } of cut) {
                execFileSync(
                    wrangler,
                    [
                        "r2",
                        "object",
                        "put",
                        `${BUCKET}/${key}`,
                        "--file",
                        join(LOCAL_DIR, key),
                        "--content-type",
                        "audio/webm",
                        "--cache-control",
                        CACHE_CONTROL,
                        "--remote"
                    ],
                    { stdio: ["ignore", "ignore", "inherit"] }
                );
                console.log(`Uploaded ${key}`);
            }
        }

        const links = entries(td, "links");
        const youtube = links.findIndex((l) => l.source === "youtube");
        if (youtube === -1) {
            addEntry(td, "links", { source: "youtube", url: youtubeUrl });
        } else if (links[youtube].url !== youtubeUrl) {
            console.warn(
                styleText(
                    "yellow",
                    `Replacing the existing YouTube link ${String(links[youtube].url)}.`
                )
            );
            updateEntry(td, "links", youtube, { url: youtubeUrl });
        }
        for (const { index, key } of cut) {
            updateEntry(td, "motifs", index, { clip: key });
        }

        const result = Track.safeParse(current(td));
        if (!result.success) fail(z.prettifyError(result.error));

        if (!changed(td)) {
            console.log(`${rel(track.path)} is already up to date.`);
        } else {
            console.log(`\n${diff(td)}\n`);
            if (dryRun) {
                console.log(`Dry run: ${rel(track.path)} not written.`);
            } else {
                save(td);
                console.log(`Wrote ${rel(track.path)}`);
            }
        }
    } finally {
        rmSync(work, { recursive: true, force: true });
    }
};

try {
    main();
} catch (error) {
    if (!(error instanceof Abort)) throw error;
    console.error(styleText("red", error.message));
    process.exitCode = 1;
}

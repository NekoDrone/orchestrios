/// <reference types="node" />
/**
 * The stamping flow shared by `data:motifs:stamp` and `data:motifs:add`: pick
 * the tracks, then give each its timestamps and confirm it. Each track is
 * written as soon as it's confirmed, so stopping halfway keeps what's done.
 *
 * Tracks that already have the motif come preloaded with their timestamps.
 * Timestamps are checked against the track's duration, and if no track is the
 * motif's origin yet, you're asked whether this one is. Edits are made in
 * place (see `track-doc.ts`) and have to pass the track schema in
 * `/src/lib/types/data/track.ts`.
 */

import { confirm, log, note, select } from "@clack/prompts";
import { Track } from "#/lib/types/data/track";
import { z } from "zod";
import { loadMotifs, loadReleases, loadTracks, originOf, rel } from "./data.ts";
import { ask, askTimestamps, pickMany, trackChoices } from "./prompt.ts";
import {
    changed,
    current,
    diff,
    openTrack,
    save,
    stampMotif
} from "./track-doc.ts";

/**
 * Stamp `motifSlug` onto tracks the user picks. Data is read fresh on each
 * call, so a motif written moments ago is found. Returns a one-line summary
 * for the caller's outro.
 */
export const stampMotifInto = async (motifSlug: string): Promise<string> => {
    const releases = loadReleases();
    const tracks = loadTracks();
    const byPath = new Map(tracks.map((t) => [t.path, t]));
    const motifName =
        loadMotifs().find((m) => m.slug === motifSlug)?.name ?? motifSlug;

    const entryOf = (path: string) =>
        byPath.get(path)?.motifs.find((m) => m.motifSlug === motifSlug);

    // Show which tracks already carry it, so they're easy to spot (or skip).
    const choices = trackChoices(tracks, releases).map((choice) => {
        const entry = entryOf(choice.value);
        if (!entry) return choice;
        return {
            ...choice,
            hint: `${choice.hint} · has it at ${entry.at.join(", ")}${
                entry.origin ? " · origin" : ""
            }`
        };
    });

    const picked = await pickMany({
        message: `Tracks to stamp with ${motifName}`,
        choices,
        required: true
    });

    let origin = originOf(tracks, motifSlug);
    const written: Array<string> = [];
    const skipped: Array<string> = [];

    for (const [n, path] of picked.entries()) {
        const track = byPath.get(path);
        if (!track) continue;
        log.step(`${n + 1}/${picked.length} · ${track.title}`);

        let at = entryOf(path)?.at ?? [];
        for (;;) {
            const td = openTrack(path);
            at = await askTimestamps(`Where ${motifName} plays`, {
                initial: at,
                duration: track.duration
            });

            const makeOrigin = origin
                ? false
                : await ask(
                      confirm({
                          message: `Is this where ${motifName} originates?`,
                          initialValue: false
                      })
                  );

            stampMotif(td, motifSlug, at, makeOrigin);
            if (!changed(td)) {
                log.info(
                    "Already stamped exactly like that — nothing to change."
                );
                break;
            }

            note(diff(td), rel(path));
            const check = Track.safeParse(current(td));
            if (!check.success) log.error(z.prettifyError(check.error));

            const action = await ask(
                select({
                    message: check.success
                        ? "Write this track?"
                        : "This doesn't pass the track schema.",
                    options: [
                        ...(check.success
                            ? [{ value: "write", label: "Write it" }]
                            : []),
                        {
                            value: "edit",
                            label: "Edit the timestamps",
                            hint: "keeps what you typed"
                        },
                        { value: "skip", label: "Skip this track" }
                    ]
                })
            );

            if (action === "write") {
                save(td);
                written.push(track.title);
                if (makeOrigin) origin = track;
                log.success(`Wrote ${rel(path)}`);
                break;
            }
            if (action === "skip") {
                skipped.push(track.title);
                break;
            }
        }
    }

    return [
        `${motifName}: stamped ${written.length} track${written.length === 1 ? "" : "s"}`,
        skipped.length ? `skipped ${skipped.join(", ")}` : ""
    ]
        .filter(Boolean)
        .join(" · ");
};

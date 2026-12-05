/// <reference types="node" />
/**
 * Add one track to `/data/tracks/<release>/<slug>.yaml` by answering prompts.
 * Made for filling in data with one hand while something plays.
 *
 * The questions follow the track schema in `/src/lib/types/data/track.ts`.
 * Only the required fields are asked every time; the rest are offered as a
 * checklist, so a quick entry stays quick. Before anything is written, the
 * result is checked against that schema and shown for a final yes/no.
 *
 * Usage: pnpm data:tracks:add
 */

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
    confirm,
    intro,
    log,
    multiselect,
    note,
    outro,
    select,
    text
} from "@clack/prompts";
import { Track } from "#/lib/types/data/track";
import { z } from "zod";
import {
    dataDir,
    knownPeople,
    loadActivities,
    loadAlbums,
    loadMotifs,
    loadReleases,
    loadTracks,
    originOf,
    rel
} from "./lib/data.ts";
import {
    ask,
    askPeople,
    askSlug,
    askTimestamps,
    isDuration,
    optionalProse,
    optionalText
} from "./lib/prompt.ts";
import { kebab } from "./lib/slug.mjs";
import type { TrackYamlInput } from "./lib/yaml.mjs";
import { trackToYaml } from "./lib/yaml.mjs";

const releases = loadReleases();
const tracks = loadTracks();
const motifs = loadMotifs();
const activities = loadActivities();
const albums = loadAlbums();
const people = knownPeople(tracks);

intro("Add a track");

// --- where it goes -----------------------------------------------------------

// Default to wherever you last added something — sessions tend to stay in one
// release.
const lastTouched = tracks.toSorted((a, b) => b.modified - a.modified).at(0);

const releaseSlug = await ask(
    select({
        message: "Release",
        initialValue: lastTouched?.releaseSlug,
        maxItems: 10,
        options: releases.map((release) => ({
            value: release.slug,
            label: release.name,
            hint: `${release.shorthand} · ${
                tracks.filter((t) => t.releaseSlug === release.slug).length
            } tracks`
        }))
    })
);
const inRelease = tracks.filter((t) => t.releaseSlug === releaseSlug);

const kind = await ask(
    select({
        message: "Kind",
        options: [
            {
                value: "track" as const,
                label: "Track",
                hint: "on a soundtrack"
            },
            {
                value: "jingle" as const,
                label: "Jingle",
                hint: "short in-game cue, no soundtrack position"
            }
        ]
    })
);

const title = (
    await ask(
        text({
            message: "Title",
            validate: (raw) => {
                const value = raw?.trim();
                if (!value) return "A title is required.";
                const slug = kebab(value);
                if (!slug) return "That title doesn't make a usable file name.";
                const clash = inRelease.find((t) => t.slug === slug);
                if (clash)
                    return `${rel(clash.path)} already exists ("${clash.title}").`;
                return undefined;
            }
        })
    )
).trim();

const slug = kebab(title);
const elsewhere = tracks.filter((t) => t.slug === slug);
if (elsewhere.length) {
    log.warn(
        `A track with this slug exists in another release: ${elsewhere
            .map((t) => rel(t.path))
            .join(", ")}`
    );
}

// --- required ----------------------------------------------------------------

let order: number | undefined;
if (kind === "track") {
    const taken = new Map(
        inRelease
            .filter((t) => t.order !== undefined)
            .map((t) => [t.order, t.title])
    );
    const next = Math.max(0, ...[...taken.keys()].map(Number)) + 1;
    order = Number(
        await ask(
            text({
                message: "Soundtrack order",
                initialValue: String(next),
                validate: (raw) => {
                    if (!/^\d+$/.test(raw?.trim() ?? ""))
                        return "A whole number, 0 or more.";
                    const holder = taken.get(Number(raw));
                    if (holder) return `${raw} is already "${holder}".`;
                    return undefined;
                }
            })
        )
    );
}

const duration = (
    await ask(
        text({
            message: "Duration",
            placeholder: "m:ss",
            validate: (raw) =>
                isDuration(raw?.trim() ?? "") ? undefined : "Expected m:ss."
        })
    )
).trim();

const composers = await askPeople("Composers", people, { required: true });

// --- optional ----------------------------------------------------------------

const extras = new Set(
    await ask(
        multiselect({
            message: "Anything else? (space to tick, enter to continue)",
            required: false,
            options: [
                { value: "arrangers", label: "Arrangers" },
                { value: "lyricists", label: "Lyricists" },
                { value: "performers", label: "Performers" },
                {
                    value: "description",
                    label: "Description",
                    hint: "a line or two"
                },
                { value: "notes", label: "Notes", hint: "longer prose" },
                { value: "playsIn", label: "Plays in", hint: "activities" },
                { value: "motifs", label: "Motifs" },
                ...(albums.length
                    ? [{ value: "albums", label: "Albums" }]
                    : []),
                { value: "links", label: "Links" }
            ]
        })
    )
);

const track: TrackYamlInput = { title, kind, composers, order, duration };

for (const role of ["arrangers", "lyricists", "performers"] as const) {
    if (extras.has(role)) {
        const label = role[0].toUpperCase() + role.slice(1);
        track[role] = await askPeople(label, people);
    }
}

if (extras.has("description")) {
    track.description = await optionalText("Description");
}

if (extras.has("notes")) {
    track.notes = await optionalProse("Notes");
}

if (extras.has("playsIn")) {
    track.playsIn = [];
    do {
        const activitySlug = await askSlug("Plays in", activities);
        const activityNote = await optionalText(
            "Note for this activity",
            "e.g. Day, Phase 2 — blank to skip"
        );
        track.playsIn.push({ activitySlug, note: activityNote });
    } while (
        await ask(
            confirm({ message: "Another activity?", initialValue: false })
        )
    );
}

if (extras.has("motifs")) {
    track.motifs = [];
    do {
        const motifSlug = await askSlug("Motif", motifs);
        const at = await askTimestamps("Where it plays", { duration });
        // At most one origin per motif across all tracks.
        const holder = originOf(tracks, motifSlug);
        if (holder) log.info(`The origin is already "${holder.title}".`);
        const origin = holder
            ? false
            : await ask(
                  confirm({
                      message: "Is this track where the motif originates?",
                      initialValue: false
                  })
              );
        const motifNote = await optionalText(
            "Note for this motif",
            "Blank to skip"
        );
        track.motifs.push({ motifSlug, at, origin, note: motifNote });
    } while (
        await ask(confirm({ message: "Another motif?", initialValue: false }))
    );
}

if (extras.has("albums")) {
    track.albums = [];
    do {
        const albumSlug = await askSlug("Album", albums);
        const position = Number(
            await ask(
                text({
                    message: "Track number on that album",
                    validate: (raw) =>
                        /^[1-9]\d*$/.test(raw?.trim() ?? "")
                            ? undefined
                            : "A whole number from 1."
                })
            )
        );
        track.albums.push({ albumSlug, track: position });
    } while (
        await ask(confirm({ message: "Another album?", initialValue: false }))
    );
}

if (extras.has("links")) {
    track.links = [];
    do {
        const url = (
            await ask(
                text({
                    message: "URL",
                    validate: (raw) =>
                        z.url().safeParse(raw?.trim()).success
                            ? undefined
                            : "That isn't a URL."
                })
            )
        ).trim();
        const source = await ask(
            select({
                message: "Source",
                options: [
                    { value: "youtube", label: "YouTube" },
                    { value: "spotify", label: "Spotify" },
                    { value: "other", label: "Something else…" }
                ]
            })
        );
        const linkNote = await optionalText(
            "Note for this link",
            "Blank to skip"
        );
        track.links.push({
            source:
                source === "other"
                    ? ((await optionalText("Source name")) ?? "other")
                    : source,
            url,
            note: linkNote
        });
    } while (
        await ask(confirm({ message: "Another link?", initialValue: false }))
    );
}

// --- check, preview, write ---------------------------------------------------

const yaml = trackToYaml(track);

// Run the result through the same schema the site uses, so nothing that would
// break the build gets written.
const check = Track.safeParse(track);
if (!check.success) {
    note(yaml, "Generated YAML");
    log.error(z.prettifyError(check.error));
    outro("Not written — track and schema mismatch.");
    process.exit(1);
}

const target = join(dataDir, "tracks", releaseSlug, `${slug}.yaml`);
note(yaml.trimEnd(), rel(target));

if (!(await ask(confirm({ message: "Write it?" })))) {
    outro("Aborted. Not saved.");
    process.exit(0);
}

// Checked again in case the file appeared while you were answering.
if (existsSync(target)) {
    log.error(`${rel(target)} appeared in the meantime — not overwriting it.`);
    process.exit(1);
}

mkdirSync(join(dataDir, "tracks", releaseSlug), { recursive: true });
writeFileSync(target, yaml);
outro(`Wrote ${rel(target)}`);

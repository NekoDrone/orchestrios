/// <reference types="node" />
/**
 * Change fields on an existing track, each prompt preloaded with what's there
 * now. List fields (motifs, plays-in, albums, links) open an editor where you
 * can edit, remove or add entries one at a time.
 *
 * The file is edited in place (see `lib/track-doc.ts`), so comments and
 * anything not touched stay as they were. Before writing you get a diff and
 * can write it, go back and change more fields, start over, or quit. Nothing
 * is written until you say so, and the result has to pass the track schema
 * in `/src/lib/types/data/track.ts`.
 *
 * The title can change, but the file name (and so the slug and URL) doesn't.
 *
 * Usage: pnpm data:tracks:amend
 */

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
    optionalText,
    pickOne,
    timestampProblem,
    trackChoices
} from "./lib/prompt.ts";
import type { ListKey, TrackDoc, TrackKey } from "./lib/track-doc.ts";
import {
    TRACK_KEYS,
    addEntry,
    changed,
    current,
    diff,
    entries,
    openTrack,
    removeEntry,
    save,
    setField,
    updateEntry
} from "./lib/track-doc.ts";

const releases = loadReleases();
const tracks = loadTracks();
const motifs = loadMotifs();
const activities = loadActivities();
const albums = loadAlbums();
const people = knownPeople(tracks);

const LABELS: Record<TrackKey, string> = {
    title: "Title",
    kind: "Kind",
    composers: "Composers",
    arrangers: "Arrangers",
    lyricists: "Lyricists",
    performers: "Performers",
    description: "Description",
    notes: "Notes",
    order: "Soundtrack order",
    duration: "Duration",
    links: "Links",
    albums: "Albums",
    playsIn: "Plays in",
    motifs: "Motifs"
};

const LISTS = new Set<string>(["motifs", "playsIn", "albums", "links"]);

const asStrings = (value: unknown): Array<string> =>
    Array.isArray(value) ? value.map(String) : [];

const str = (value: unknown) =>
    typeof value === "string" || typeof value === "number"
        ? String(value)
        : undefined;

const clip = (s: string, n = 48) =>
    s.length > n ? `${s.slice(0, n - 1)}…` : s;

/** One line per list entry, for the list editor and field hints. */
const describeEntry = (key: ListKey, e: Record<string, unknown>): string => {
    switch (key) {
        case "motifs": {
            const name =
                motifs.find((m) => m.slug === e.motifSlug)?.name ??
                str(e.motifSlug);
            return `${name} @ ${asStrings(e.at).join(", ")}${
                e.origin ? " · origin" : ""
            }${e.note ? ` · ${clip(String(e.note), 24)}` : ""}`;
        }
        case "playsIn": {
            const name =
                activities.find((a) => a.slug === e.activitySlug)?.name ??
                str(e.activitySlug);
            return e.note ? `${name} (${str(e.note)})` : `${name}`;
        }
        case "albums":
            return `${str(e.albumSlug)} #${str(e.track)}`;
        case "links":
            return `${str(e.source)}: ${clip(str(e.url) ?? "", 40)}`;
    }
};

/** What a field holds right now, short enough for a hint. */
const summarise = (key: TrackKey, value: unknown): string => {
    if (value === undefined || value === null) return "—";
    if (LISTS.has(key)) {
        const list = value as Array<Record<string, unknown>>;
        return list.length
            ? clip(list.map((e) => describeEntry(key as ListKey, e)).join("; "))
            : "—";
    }
    if (Array.isArray(value)) return clip(value.join(", ")) || "—";
    return clip(String(value).replace(/\s+/g, " "));
};

// --- which track -------------------------------------------------------------

intro("Amend a track");

const path = await pickOne("Which track?", trackChoices(tracks, releases));
const meta = tracks.find((t) => t.path === path);
if (!meta) throw new Error(`Lost track of ${path}.`);
let td = openTrack(path);

// --- per-field editors -------------------------------------------------------

const editOrder = async (doc: TrackDoc) => {
    const now = current(doc);
    const jingle = now.kind === "jingle";
    const taken = new Map(
        tracks
            .filter(
                (t) =>
                    t.releaseSlug === meta.releaseSlug &&
                    t.path !== path &&
                    t.order !== undefined
            )
            .map((t) => [t.order, t.title])
    );
    const raw = await ask(
        text({
            message: jingle
                ? `${LABELS.order} (blank for none — it's a jingle)`
                : LABELS.order,
            initialValue: str(now.order) ?? "",
            validate: (input) => {
                const value = input?.trim() ?? "";
                if (!value) return jingle ? undefined : "Tracks need an order.";
                if (!/^\d+$/.test(value)) return "A whole number, 0 or more.";
                const holder = taken.get(Number(value));
                if (holder) return `${value} is already "${holder}".`;
                return undefined;
            }
        })
    );
    const value = (raw as string | undefined)?.trim();
    setField(doc, "order", value ? Number(value) : undefined);
};

const askEntry = async (
    key: ListKey,
    init: Record<string, unknown> = {},
    index = -1
): Promise<Record<string, unknown>> => {
    switch (key) {
        case "motifs": {
            const others = entries(td, "motifs").filter((_, i) => i !== index);
            let motifSlug: string;
            for (;;) {
                motifSlug = await askSlug("Motif", motifs, str(init.motifSlug));
                if (!others.some((e) => e.motifSlug === motifSlug)) break;
                log.warn(
                    "This track already has that motif — add timestamps to that entry instead."
                );
            }
            const at = await askTimestamps("Where it plays", {
                initial: asStrings(init.at),
                duration: str(current(td).duration)
            });
            const holder = originOf(tracks, motifSlug, path);
            let origin = init.origin === true;
            if (holder && !origin) {
                log.info(`The origin is already "${holder.title}".`);
            } else {
                origin = await ask(
                    confirm({
                        message: "Is this track where the motif originates?",
                        initialValue: origin
                    })
                );
            }
            const entryNote = await optionalText(
                "Note",
                "Blank for none",
                str(init.note)
            );
            return {
                motifSlug,
                origin: origin || undefined,
                at,
                note: entryNote
            };
        }
        case "playsIn":
            return {
                activitySlug: await askSlug(
                    "Activity",
                    activities,
                    str(init.activitySlug)
                ),
                note: await optionalText(
                    "Note",
                    "e.g. Day, Phase 2 — blank for none",
                    str(init.note)
                )
            };
        case "albums":
            return {
                albumSlug: await askSlug("Album", albums, str(init.albumSlug)),
                track: Number(
                    await ask(
                        text({
                            message: "Track number on that album",
                            initialValue: str(init.track) ?? "",
                            validate: (raw) =>
                                /^[1-9]\d*$/.test(raw?.trim() ?? "")
                                    ? undefined
                                    : "A whole number from 1."
                        })
                    )
                )
            };
        case "links": {
            const url = (
                await ask(
                    text({
                        message: "URL",
                        initialValue: str(init.url) ?? "",
                        validate: (raw) =>
                            z.url().safeParse(raw?.trim()).success
                                ? undefined
                                : "That isn't a URL."
                    })
                )
            ).trim();
            const known = ["youtube", "spotify"];
            const was = str(init.source);
            const picked = await ask(
                select({
                    message: "Source",
                    initialValue: was && !known.includes(was) ? "other" : was,
                    options: [
                        { value: "youtube", label: "YouTube" },
                        { value: "spotify", label: "Spotify" },
                        { value: "other", label: "Something else…" }
                    ]
                })
            );
            const source =
                picked === "other"
                    ? ((await optionalText(
                          "Source name",
                          undefined,
                          was && !known.includes(was) ? was : undefined
                      )) ?? "other")
                    : picked;
            const entryNote = await optionalText(
                "Note",
                "Blank for none",
                str(init.note)
            );
            return { source, url, note: entryNote };
        }
    }
};

const editList = async (key: ListKey) => {
    for (;;) {
        const list = entries(td, key);
        const choice = await ask(
            select({
                message: `${LABELS[key]} — pick an entry, or add one`,
                initialValue: "add",
                options: [
                    ...list.map((e, i) => ({
                        value: String(i),
                        label: describeEntry(key, e)
                    })),
                    { value: "add", label: "+ Add" },
                    { value: "done", label: "Done" }
                ]
            })
        );
        if (choice === "done") return;
        if (choice === "add") {
            addEntry(td, key, await askEntry(key));
            continue;
        }
        const index = Number(choice);
        const action = await ask(
            select({
                message: describeEntry(key, list[index]),
                options: [
                    { value: "edit", label: "Edit" },
                    { value: "remove", label: "Remove" },
                    { value: "back", label: "Back" }
                ]
            })
        );
        if (action === "edit") {
            updateEntry(
                td,
                key,
                index,
                await askEntry(key, list[index], index)
            );
        } else if (action === "remove") {
            removeEntry(td, key, index);
        }
    }
};

const editField = async (key: TrackKey) => {
    const now = current(td);
    switch (key) {
        case "title": {
            const title = await ask(
                text({
                    message: `${LABELS.title} (the file name stays the same)`,
                    initialValue: str(now.title) ?? "",
                    validate: (raw) =>
                        raw?.trim() ? undefined : "A title is required."
                })
            );
            setField(td, "title", title.trim());
            return;
        }
        case "kind": {
            const kind = await ask(
                select({
                    message: LABELS.kind,
                    initialValue: str(now.kind) ?? "track",
                    options: [
                        {
                            value: "track",
                            label: "Track",
                            hint: "on a soundtrack"
                        },
                        {
                            value: "jingle",
                            label: "Jingle",
                            hint: "short in-game cue, no soundtrack position"
                        }
                    ]
                })
            );
            // "track" is the default, so it's left implicit.
            setField(td, "kind", kind === "jingle" ? "jingle" : undefined);
            if (kind === "track" && now.order === undefined) {
                log.info("Tracks need a soundtrack order.");
                await editOrder(td);
            }
            return;
        }
        case "composers":
        case "arrangers":
        case "lyricists":
        case "performers":
            setField(
                td,
                key,
                await askPeople(LABELS[key], people, {
                    required: key === "composers",
                    initial: asStrings(now[key])
                })
            );
            return;
        case "description":
            setField(
                td,
                key,
                await optionalText(
                    LABELS.description,
                    "Blank to remove",
                    str(now.description)
                )
            );
            return;
        case "notes":
            setField(
                td,
                key,
                await optionalProse(LABELS.notes, str(now.notes))
            );
            return;
        case "order":
            await editOrder(td);
            return;
        case "duration": {
            const duration = (
                await ask(
                    text({
                        message: LABELS.duration,
                        initialValue: str(now.duration) ?? "",
                        validate: (raw) =>
                            isDuration(raw?.trim() ?? "")
                                ? undefined
                                : "Expected m:ss."
                    })
                )
            ).trim();
            setField(td, "duration", duration);
            for (const e of entries(td, "motifs")) {
                const problem = timestampProblem(
                    asStrings(e.at).join(","),
                    duration
                );
                if (problem) log.warn(`${str(e.motifSlug)}: ${problem}`);
            }
            return;
        }
        case "links":
        case "albums":
        case "playsIn":
        case "motifs":
            await editList(key);
            return;
    }
};

// --- choose fields, edit, review ---------------------------------------------

for (;;) {
    const now = current(td);
    const fields = await ask(
        multiselect<TrackKey>({
            message: `${meta.title} — which fields? (space to tick, enter to continue)`,
            required: true,
            options: TRACK_KEYS.filter(
                (k) => k !== "albums" || albums.length > 0 || now.albums
            ).map((key) => ({
                value: key,
                label: LABELS[key],
                hint: summarise(key, now[key])
            }))
        })
    );

    for (const key of fields) await editField(key);

    if (!changed(td)) {
        const next = await ask(
            select({
                message: "Nothing has changed.",
                options: [
                    { value: "more", label: "Pick fields again" },
                    { value: "quit", label: "Quit" }
                ]
            })
        );
        if (next === "quit") break;
        continue;
    }

    note(diff(td), rel(path));
    const check = Track.safeParse(current(td));
    if (!check.success) log.error(z.prettifyError(check.error));

    const action = await ask(
        select({
            message: check.success
                ? "Write these changes?"
                : "This doesn't pass the track schema yet.",
            options: [
                ...(check.success
                    ? [{ value: "write", label: "Write it" }]
                    : []),
                {
                    value: "more",
                    label: "Change more fields",
                    hint: "keeps these edits"
                },
                {
                    value: "reset",
                    label: "Start over",
                    hint: "drops these edits"
                },
                { value: "quit", label: "Quit without writing" }
            ]
        })
    );

    if (action === "write") {
        save(td);
        outro(`Wrote ${rel(path)}`);
        process.exit(0);
    }
    if (action === "reset") td = openTrack(path);
    if (action === "quit") break;
}

outro("Nothing was written.");

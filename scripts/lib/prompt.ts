/// <reference types="node" />
/**
 * Shared bits for the interactive scripts: cancelling cleanly, and the
 * prompts that recur across them (people, timestamps, picking from data).
 */

import {
    autocomplete,
    cancel,
    isCancel,
    multiline,
    text
} from "@clack/prompts";
import { TrackTimestamp } from "#/lib/types/data/track";
import type { Named, TrackFile } from "./data.ts";
import type { Release } from "#/lib/types/data/releases";

/**
 * Unwrap a prompt's answer, or leave without writing anything when it was
 * cancelled (Ctrl-C / Esc).
 */
export const ask = async <T>(
    prompt: Promise<T>
): Promise<Exclude<T, symbol>> => {
    const answer = await prompt;
    if (isCancel(answer)) {
        cancel("Cancelled. No data was saved.");
        process.exit(0);
    }
    return answer as Exclude<T, symbol>;
};

/** Text that may be left blank, coming back as `undefined` when it is. */
export const optionalText = async (
    message: string,
    placeholder?: string,
    initialValue?: string
): Promise<string | undefined> => {
    const answer = await ask(text({ message, placeholder, initialValue }));
    // An untouched text prompt can resolve to `undefined` rather than "".
    return (answer as string | undefined)?.trim() || undefined;
};

/**
 * Several lines of prose, with paragraphs separated by a blank line. Enter
 * alone adds a line, so Tab moves to [ submit ]. Blank comes back as
 * `undefined`.
 */
export const optionalProse = async (
    message: string,
    initialValue?: string
): Promise<string | undefined> => {
    const answer = await ask(
        multiline({
            message: `${message} (blank line between paragraphs; tab to [ submit ])`,
            showSubmit: true,
            initialValue: initialValue?.trimEnd()
        })
    );
    return (answer as string | undefined)?.trim() || undefined;
};

export const splitList = (raw: string | undefined) =>
    (raw ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

export interface Choice {
    value: string;
    label: string;
    hint?: string;
}

const DONE = "\u0000done";
const NEW = "\u0000new:";
const REMOVE = "\u0000remove:";

const matches = (choice: Choice, needle: string) =>
    `${choice.label} ${choice.hint ?? ""} ${choice.value}`
        .toLowerCase()
        .includes(needle);

/**
 * Pick several things one at a time: type to search, Enter on the highlighted
 * row to add it. With an empty search, Enter on "Done" finishes and "Remove …"
 * rows take back a pick (or a preloaded value). With `allowNew`, an "Add …"
 * row accepts whatever was typed. Picks keep the order they were made in.
 */
export const pickMany = async ({
    message,
    choices,
    initial = [],
    required = false,
    allowNew = false,
    placeholder = "Type to search…"
}: {
    message: string;
    choices: Array<Choice>;
    initial?: Array<string>;
    required?: boolean;
    allowNew?: boolean;
    placeholder?: string;
}): Promise<Array<string>> => {
    const chosen = [...initial];
    const labelOf = (value: string) =>
        choices.find((c) => c.value === value)?.label ?? value;
    for (;;) {
        const canFinish = chosen.length > 0 || !required;
        const picked = await ask(
            autocomplete<string>({
                message: chosen.length
                    ? `${message}: ${chosen.map(labelOf).join(", ")}`
                    : message,
                placeholder,
                maxItems: 8,
                options() {
                    const search = this.userInput.trim();
                    const needle = search.toLowerCase();
                    const pool = choices.filter(
                        (c) => !chosen.includes(c.value)
                    );
                    const exists = [...choices.map((c) => c.label), ...chosen]
                        .map((v) => v.toLowerCase())
                        .includes(needle);
                    return [
                        ...(!search && canFinish
                            ? [
                                  {
                                      value: DONE,
                                      label: chosen.length ? "Done" : "Skip",
                                      hint: chosen.length ? undefined : "none"
                                  }
                              ]
                            : []),
                        ...(!search
                            ? chosen.map((v) => ({
                                  value: REMOVE + v,
                                  label: `Remove ${labelOf(v)}`
                              }))
                            : []),
                        ...(needle
                            ? pool.filter((c) => matches(c, needle))
                            : pool),
                        ...(allowNew && search && !exists
                            ? [
                                  {
                                      value: NEW + search,
                                      label: `Add "${search}"`,
                                      hint: "new"
                                  }
                              ]
                            : [])
                    ];
                }
            })
        );
        if (picked === DONE) return chosen;
        if (picked.startsWith(REMOVE)) {
            const value = picked.slice(REMOVE.length);
            chosen.splice(chosen.indexOf(value), 1);
        } else {
            chosen.push(
                picked.startsWith(NEW) ? picked.slice(NEW.length) : picked
            );
        }
    }
};

/**
 * Credit people, searching everyone already credited so spellings stay
 * consistent; new names can be typed in. `initial` preloads the current
 * credits when amending.
 */
export const askPeople = (
    role: string,
    known: Array<string>,
    { required = false, initial = [] as Array<string> } = {}
): Promise<Array<string>> =>
    pickMany({
        message: role,
        choices: known.map((name) => ({ value: name, label: name })),
        initial,
        required,
        allowNew: true,
        placeholder: "Type a name…"
    });

/** Pick one thing, searching labels, hints and values. */
export const pickOne = (
    message: string,
    choices: Array<Choice>,
    initialValue?: string
): Promise<string> =>
    ask(
        autocomplete({
            message,
            options: choices,
            initialValue: choices.some((c) => c.value === initialValue)
                ? initialValue
                : undefined,
            placeholder: "Type to search…",
            maxItems: 8,
            filter: (search, option) =>
                matches(option as Choice, search.toLowerCase())
        })
    );

/** Pick one slug from some data (motifs, activities, albums). */
export const askSlug = (
    message: string,
    items: Array<Named>,
    initialValue?: string
): Promise<string> =>
    pickOne(
        message,
        items.map((item) => ({
            value: item.slug,
            label: item.name,
            hint: item.hint ? `${item.slug} · ${item.hint}` : item.slug
        })),
        initialValue
    );

export const isDuration = (s: string) => /^\d+:[0-5]\d$/.test(s);

const seconds = (t: string) => {
    const [m, s] = t.split(":").map(Number);
    return m * 60 + s;
};

/** `m:ss` or `m:ss-m:ss`, as the track schema accepts them. */
export const isTimestamp = (s: string) => TrackTimestamp.safeParse(s).success;

/**
 * What's wrong with a comma-separated list of timestamps, if anything: bad
 * format, a range that ends before it starts, or anything past `duration`.
 */
export const timestampProblem = (
    raw: string | undefined,
    duration?: string
): string | undefined => {
    const parts = splitList(raw);
    if (!parts.length) return "At least one timestamp is needed.";
    const limit =
        duration && isDuration(duration) ? seconds(duration) : undefined;
    for (const part of parts) {
        if (!isTimestamp(part)) return `"${part}" isn't m:ss or m:ss-m:ss.`;
        const times = part.split("-").map(seconds);
        const start = times[0];
        const end = times.at(1);
        if (end !== undefined && end <= start)
            return `"${part}" ends before it starts.`;
        if (limit !== undefined && (end ?? start) > limit)
            return `"${part}" runs past the end of the track (${duration}).`;
    }
    return undefined;
};

/**
 * One or more timestamps, comma-separated, checked against the track's
 * duration and returned in order of start time. `initial` preloads existing
 * ones so they can be kept, edited or added to.
 */
export const askTimestamps = async (
    message: string,
    {
        initial = [] as Array<string>,
        duration = undefined as string | undefined
    } = {}
): Promise<Array<string>> =>
    splitList(
        await ask(
            text({
                message: duration
                    ? `${message} (track is ${duration})`
                    : message,
                placeholder: "e.g. 0:00-0:12, 2:52-3:14",
                initialValue: initial.join(", "),
                validate: (raw) => timestampProblem(raw, duration)
            })
        )
    ).sort((a, b) => seconds(a.split("-")[0]) - seconds(b.split("-")[0]));

/** Tracks as search choices: title, then release, position and length. */
export const trackChoices = (
    tracks: Array<TrackFile>,
    releases: Array<Release>
): Array<Choice> => {
    const shorthand = new Map(releases.map((r) => [r.slug, r.shorthand]));
    return tracks.map((t) => ({
        value: t.path,
        label: t.title,
        hint: [
            shorthand.get(t.releaseSlug) ?? t.releaseSlug,
            t.kind === "jingle" ? "jingle" : `#${t.order ?? "?"}`,
            t.duration
        ]
            .filter(Boolean)
            .join(" · ")
    }));
};

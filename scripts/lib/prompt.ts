/// <reference types="node" />
/**
 * Shared bits for the interactive scripts: cancelling cleanly, and the
 * prompts that recur across them (people, timestamps, picking from data).
 */

import { autocomplete, cancel, isCancel, text } from "@clack/prompts";
import { TrackTimestamp } from "#/lib/types/data/track";
import type { Named } from "./data.ts";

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
    placeholder?: string
): Promise<string | undefined> => {
    const answer = await ask(text({ message, placeholder }));
    // An untouched text prompt can resolve to `undefined` rather than "".
    return (answer as string | undefined)?.trim() || undefined;
};

const splitList = (raw: string | undefined) =>
    (raw ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

const DONE = "\u0000done";
const NEW = "\u0000new:";

/**
 * Credit people one at a time: type to search everyone already credited and
 * press Enter on the highlighted name, or on "Add …" for someone new. Enter
 * on an empty search finishes. Picking from the list keeps spellings
 * consistent across tracks; credit order is the order you pick in.
 */
export const askPeople = async (
    role: string,
    known: Array<string>,
    { required = false } = {}
): Promise<Array<string>> => {
    const chosen: Array<string> = [];
    for (;;) {
        const canFinish = chosen.length > 0 || !required;
        const picked = await ask(
            autocomplete<string>({
                message: chosen.length
                    ? `${role}: ${chosen.join(", ")} — anyone else?`
                    : role,
                placeholder: "Type a name…",
                maxItems: 8,
                options() {
                    const search = this.userInput.trim();
                    const needle = search.toLowerCase();
                    const pool = known.filter((n) => !chosen.includes(n));
                    const matches = needle
                        ? pool.filter((n) => n.toLowerCase().includes(needle))
                        : pool;
                    const isKnown = known.some(
                        (n) => n.toLowerCase() === needle
                    );
                    return [
                        ...(!search && canFinish
                            ? [
                                  {
                                      value: DONE,
                                      label: chosen.length ? "Done" : "Skip",
                                      hint: chosen.length
                                          ? undefined
                                          : `no ${role.toLowerCase()}`
                                  }
                              ]
                            : []),
                        ...matches.map((n) => ({ value: n, label: n })),
                        ...(search && !isKnown && !chosen.includes(search)
                            ? [
                                  {
                                      value: NEW + search,
                                      label: `Add "${search}"`,
                                      hint: "new name"
                                  }
                              ]
                            : [])
                    ];
                }
            })
        );
        if (picked === DONE) return chosen;
        chosen.push(picked.startsWith(NEW) ? picked.slice(NEW.length) : picked);
    }
};

/** Pick one slug from some data, searching names, slugs and hints. */
export const askSlug = async (
    message: string,
    items: Array<Named>
): Promise<string> =>
    ask(
        autocomplete({
            message,
            options: items.map((item) => ({
                value: item.slug,
                label: item.name,
                hint: item.hint ? `${item.slug} · ${item.hint}` : item.slug
            })),
            placeholder: "Type to search…",
            maxItems: 8,
            filter: (search, option) =>
                `${option.label} ${option.hint}`
                    .toLowerCase()
                    .includes(search.toLowerCase())
        })
    );

export const isDuration = (s: string) => /^\d+:[0-5]\d$/.test(s);

/** `m:ss` or `m:ss-m:ss`, as the track schema accepts them. */
export const isTimestamp = (s: string) => TrackTimestamp.safeParse(s).success;

/** One or more timestamps, comma-separated. */
export const askTimestamps = async (message: string): Promise<Array<string>> =>
    splitList(
        await ask(
            text({
                message,
                placeholder: "e.g. 0:00-0:12, 2:52-3:14",
                validate: (raw) => {
                    const parts = splitList(raw);
                    if (!parts.length)
                        return "At least one timestamp is needed.";
                    const bad = parts.find((p) => !isTimestamp(p));
                    if (bad) return `"${bad}" isn't m:ss or m:ss-m:ss.`;
                    return undefined;
                }
            })
        )
    );

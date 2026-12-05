/// <reference types="node" />
/**
 * Editing an existing track file in place. The file is parsed into a `yaml`
 * Document and only the touched values change, so comments (import headers,
 * `# Uncredited` asides), quoting and flow lists elsewhere survive, as do keys
 * these scripts don't know about (e.g. a motif's `clip`).
 *
 * New keys are slotted in schema order rather than appended, and values are
 * written in the same style as the hand-written files: flow lists for credits
 * and timestamps, quoted durations and timestamps, `|` blocks for notes.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { styleText } from "node:util";
import type { Document, Node } from "yaml";
import {
    Pair,
    Scalar,
    YAMLMap,
    YAMLSeq,
    isMap,
    isNode,
    isScalar,
    isSeq,
    parseDocument
} from "yaml";

/** Top-level key order, as in `/src/lib/types/data/track.ts`. */
export const TRACK_KEYS = [
    "title",
    "kind",
    "composers",
    "arrangers",
    "lyricists",
    "performers",
    "description",
    "notes",
    "order",
    "duration",
    "links",
    "albums",
    "playsIn",
    "motifs"
] as const;

export type TrackKey = (typeof TRACK_KEYS)[number];

/** Key order inside each kind of list entry. */
export const ENTRY_KEYS = {
    motifs: ["motifSlug", "origin", "at", "note", "clip"],
    playsIn: ["activitySlug", "note"],
    albums: ["albumSlug", "track"],
    links: ["source", "url", "note"]
} as const;

export type ListKey = keyof typeof ENTRY_KEYS;

const PEOPLE = new Set(["composers", "arrangers", "lyricists", "performers"]);

export interface TrackDoc {
    path: string;
    /** The file as it was read, to diff against and to detect outside edits. */
    original: string;
    doc: Document;
    indent: number;
}

/** Files are indented 2 or 4 spaces; keep whichever this one uses. */
const detectIndent = (src: string) => /^( +)- /m.exec(src)?.[1].length ?? 4;

export const openTrack = (path: string): TrackDoc => {
    const original = readFileSync(path, "utf8");
    return {
        path,
        original,
        doc: parseDocument(original),
        indent: detectIndent(original)
    };
};

export const render = (td: TrackDoc): string =>
    td.doc.toString({
        indent: td.indent,
        indentSeq: true,
        lineWidth: 0,
        flowCollectionPadding: false
    });

/** Plain JS view of the document as it stands, edits included. */
export const current = (td: TrackDoc): Record<string, unknown> =>
    (td.doc.toJS() ?? {}) as Record<string, unknown>;

const quoted = (value: string) => {
    const node = new Scalar(value);
    node.type = "QUOTE_DOUBLE";
    return node;
};

const flowList = (values: Array<string>, quote = false) => {
    const seq = new YAMLSeq();
    seq.flow = true;
    seq.items = values.map((v) => (quote ? quoted(v) : new Scalar(v)));
    return seq;
};

/** Build a node for `key`, styled the way the hand-written files are. */
const toNode = (td: TrackDoc, key: string, value: unknown): Node => {
    if (isNode(value)) return value;
    if (key === "at") return flowList(value as Array<string>, true);
    if (PEOPLE.has(key)) return flowList(value as Array<string>);
    if (key === "duration") return quoted(String(value));
    if (key === "notes") {
        // A trailing newline makes this `|` rather than `|-`.
        const node = new Scalar(`${String(value).trimEnd()}\n`);
        node.type = "BLOCK_LITERAL";
        return node;
    }
    return td.doc.createNode(value);
};

/**
 * Swap the value in `pair`, reusing the old node where the shapes match so
 * its comments and style carry over.
 */
const assign = (pair: Pair, next: Node) => {
    const prev = pair.value;
    // A fresh plain scalar takes on the old one's style; `yaml` still quotes
    // it if the new value can't be written plain.
    if (
        isScalar(prev) &&
        isScalar(next) &&
        (next.type === undefined || prev.type === next.type)
    ) {
        prev.value = next.value;
    } else if (isSeq(prev) && isSeq(next) && prev.flow === next.flow) {
        prev.items = next.items;
    } else {
        if (prev && typeof prev === "object" && "comment" in prev) {
            next.comment = (prev as Node).comment;
        }
        pair.value = next;
    }
};

/**
 * Set `key` on `map` (or delete it when `value` is undefined, empty or an
 * empty list), inserting a new key before the first key that comes after it
 * in `order`.
 */
const setKey = (
    td: TrackDoc,
    map: YAMLMap,
    key: string,
    value: unknown,
    order: ReadonlyArray<string>
) => {
    const empty =
        value === undefined ||
        value === "" ||
        (Array.isArray(value) && value.length === 0);
    const index = map.items.findIndex(
        (p) => isScalar(p.key) && p.key.value === key
    );
    if (empty) {
        if (index !== -1) map.items.splice(index, 1);
        return;
    }
    const node = toNode(td, key, value);
    if (index !== -1) {
        assign(map.items[index], node);
        return;
    }
    const rank = order.indexOf(key);
    const before = map.items.findIndex((p) => {
        const other = isScalar(p.key) ? order.indexOf(String(p.key.value)) : -1;
        return other > rank;
    });
    const pair = new Pair(new Scalar(key), node);
    if (before === -1) map.items.push(pair);
    else map.items.splice(before, 0, pair);
};

const root = (td: TrackDoc): YAMLMap => {
    if (!isMap(td.doc.contents))
        throw new Error(`${td.path} isn't a YAML map.`);
    return td.doc.contents;
};

/** Set (or with `undefined`, remove) a top-level field. */
export const setField = (td: TrackDoc, key: TrackKey, value: unknown) =>
    setKey(td, root(td), key, value, TRACK_KEYS);

const list = (td: TrackDoc, key: ListKey): YAMLSeq | undefined => {
    const node = root(td).get(key, true);
    return isSeq(node) ? node : undefined;
};

/** Entries of a list field, as plain objects. */
export const entries = (
    td: TrackDoc,
    key: ListKey
): Array<Record<string, unknown>> =>
    (list(td, key)?.items ?? []).map((item) =>
        isMap(item) ? (item.toJSON() as Record<string, unknown>) : {}
    );

/**
 * Change the given keys of entry `index` (undefined removes a key). Keys not
 * mentioned — and comments — are left alone.
 */
export const updateEntry = (
    td: TrackDoc,
    key: ListKey,
    index: number,
    values: Record<string, unknown>
) => {
    const item = list(td, key)?.items[index];
    if (!isMap(item)) throw new Error(`No ${key} entry ${index}.`);
    for (const [k, v] of Object.entries(values)) {
        setKey(td, item, k, v, ENTRY_KEYS[key]);
    }
};

export const addEntry = (
    td: TrackDoc,
    key: ListKey,
    values: Record<string, unknown>
) => {
    const item = new YAMLMap();
    for (const k of ENTRY_KEYS[key]) {
        if (values[k] !== undefined)
            setKey(td, item, k, values[k], ENTRY_KEYS[key]);
    }
    const seq = list(td, key);
    if (seq) {
        seq.items.push(item);
    } else {
        const fresh = new YAMLSeq();
        fresh.items.push(item);
        setKey(td, root(td), key, fresh, TRACK_KEYS);
    }
};

export const removeEntry = (td: TrackDoc, key: ListKey, index: number) => {
    const seq = list(td, key);
    seq?.items.splice(index, 1);
    if (seq && seq.items.length === 0) setField(td, key, undefined);
};

/**
 * Add `at` to this track's entry for a motif, creating the entry if needed.
 * `origin` is only ever switched on here, never off.
 */
export const stampMotif = (
    td: TrackDoc,
    motifSlug: string,
    at: Array<string>,
    origin: boolean
) => {
    const index = entries(td, "motifs").findIndex(
        (m) => m.motifSlug === motifSlug
    );
    if (index === -1) {
        addEntry(td, "motifs", { motifSlug, origin: origin || undefined, at });
    } else {
        updateEntry(td, "motifs", index, {
            at,
            ...(origin ? { origin: true } : {})
        });
    }
};

/** Write the edits, unless the file changed on disk since it was opened. */
export const save = (td: TrackDoc): string => {
    if (readFileSync(td.path, "utf8") !== td.original) {
        throw new Error(
            `${td.path} changed on disk while you were editing — not overwriting it.`
        );
    }
    const text = render(td);
    writeFileSync(td.path, text);
    return text;
};

/**
 * A line diff of the edits so far, with two lines of context around each
 * change. Small files, so a plain LCS table is fine.
 */
export const diff = (td: TrackDoc): string => {
    const a = td.original.trimEnd().split("\n");
    const b = render(td).trimEnd().split("\n");
    const lcs = Array.from({ length: a.length + 1 }, () =>
        new Array<number>(b.length + 1).fill(0)
    );
    for (let i = a.length - 1; i >= 0; i--) {
        for (let j = b.length - 1; j >= 0; j--) {
            lcs[i][j] =
                a[i] === b[j]
                    ? lcs[i + 1][j + 1] + 1
                    : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
        }
    }
    const ops: Array<[" " | "-" | "+", string]> = [];
    let i = 0;
    let j = 0;
    while (i < a.length || j < b.length) {
        if (i < a.length && j < b.length && a[i] === b[j]) {
            ops.push([" ", a[i++]]);
            j++;
        } else if (
            i < a.length &&
            (j === b.length || lcs[i + 1][j] >= lcs[i][j + 1])
        ) {
            ops.push(["-", a[i++]]);
        } else {
            ops.push(["+", b[j++]]);
        }
    }
    const near = (k: number) =>
        ops.slice(Math.max(0, k - 2), k + 3).some(([op]) => op !== " ");
    const out: Array<string> = [];
    let skipped = false;
    ops.forEach(([op, line], k) => {
        if (op === " " && !near(k)) {
            if (!skipped) out.push(styleText("dim", "…"));
            skipped = true;
            return;
        }
        skipped = false;
        if (op === "+") out.push(styleText("green", `+ ${line}`));
        else if (op === "-") out.push(styleText("red", `- ${line}`));
        else out.push(styleText("dim", `  ${line}`));
    });
    return out.join("\n");
};

export const changed = (td: TrackDoc) => render(td) !== td.original;

/**
 * YAML emission for the scripts in this directory.
 *
 * Hand-rolled on purpose so the output matches how the data is written by
 * hand: flow sequences for credits and timestamps, quoted durations, 4-space
 * indents. Reading YAML is done with the `yaml` package (see `data.ts`).
 *
 * The schemas these emit against live in `/src/lib/types/data/` — if the two
 * ever disagree, those win.
 */

const needsQuotes = (s, { flow = false } = {}) =>
    s === "" ||
    s !== s.trim() ||
    /^[-?:,[\]{}#&*!|>'"%@`]/.test(s) ||
    /:\s|\s#/.test(s) ||
    /[\n\r]/.test(s) ||
    /^(?:true|false|null|~|-?\d+(?:\.\d+)?|\d+:\d+)$/i.test(s) ||
    (flow && /[,[\]{}]/.test(s));

export const scalar = (value, options) => {
    const s = String(value);
    return needsQuotes(s, options) ? JSON.stringify(s) : s;
};

export const flowSeq = (values) =>
    `[${values.map((v) => scalar(v, { flow: true })).join(", ")}]`;

/** Timestamps are always quoted — bare `1:20` is sexagesimal in YAML 1.1. */
export const quotedFlowSeq = (values) =>
    `[${values.map((v) => JSON.stringify(String(v))).join(", ")}]`;

/** Emit `key: value` pairs at `indent`, skipping undefined/empty entries. */
export const block = (pairs, indent = "") =>
    pairs
        .filter(([, value]) => value !== undefined && value !== "")
        .map(([key, value]) => `${indent}${key}: ${value}`);

/** A comment header: one string, or an array of lines. */
const banner = (text) =>
    [text ?? []].flat().map((line) => (line ? `# ${line}` : "#"));

/**
 * `key: |` followed by the text indented beneath it. Used for prose, where
 * paragraphs are separated by a blank line.
 */
const literal = (key, text) =>
    text
        ? [
              `${key}: |`,
              ...text
                  .trimEnd()
                  .split("\n")
                  .map((line) => (line.trim() ? `    ${line.trimEnd()}` : ""))
          ]
        : [];

/** `key: [a, b]`, omitted entirely when the list is empty. */
const people = (key, names) =>
    names?.length ? [`${key}: ${flowSeq(names)}`] : [];

const links = (lines, sources) => {
    if (!sources?.length) return;
    lines.push("links:");
    for (const link of sources) {
        lines.push(`    - source: ${scalar(link.source)}`);
        lines.push(`      url: ${scalar(link.url)}`);
        lines.push(
            ...block([["note", link.note && scalar(link.note)]], "      ")
        );
    }
};

/** `/data/tracks/<release>/<slug>.yaml` — see `/src/lib/types/data/track.ts`. */
export const trackToYaml = (track, options = {}) => {
    const lines = [
        ...banner(options.banner),
        `title: ${scalar(track.title)}`,
        // "track" is the schema default, so only a jingle spells it out.
        ...(track.kind === "jingle" ? ["kind: jingle"] : []),
        `composers: ${flowSeq(track.composers)}`,
        ...people("arrangers", track.arrangers),
        ...people("lyricists", track.lyricists),
        ...people("performers", track.performers),
        ...block([
            ["description", track.description && scalar(track.description)]
        ]),
        ...literal("notes", track.notes),
        ...block([
            ["order", track.order],
            ["duration", track.duration && scalar(track.duration)]
        ])
    ];

    links(lines, track.links);

    if (track.albums?.length) {
        lines.push("albums:");
        for (const album of track.albums) {
            lines.push(`    - albumSlug: ${scalar(album.albumSlug)}`);
            lines.push(`      track: ${album.track}`);
        }
    }

    if (track.playsIn?.length) {
        lines.push("playsIn:");
        for (const activity of track.playsIn) {
            lines.push(`    - activitySlug: ${scalar(activity.activitySlug)}`);
            lines.push(
                ...block(
                    [["note", activity.note && scalar(activity.note)]],
                    "      "
                )
            );
        }
    }

    if (track.motifs?.length) {
        lines.push("motifs:");
        for (const motif of track.motifs) {
            lines.push(`    - motifSlug: ${scalar(motif.motifSlug)}`);
            if (motif.origin) lines.push("      origin: true");
            lines.push(`      at: ${quotedFlowSeq(motif.at)}`);
            lines.push(
                ...block(
                    [
                        ["note", motif.note && scalar(motif.note)],
                        ["clip", motif.clip && scalar(motif.clip)]
                    ],
                    "      "
                )
            );
        }
    }

    return `${lines.join("\n")}\n`;
};

/** `/data/motifs/<slug>.yaml` — see `/src/lib/types/data/motif.ts`. */
export const motifToYaml = (motif) => {
    const lines = [
        `name: ${scalar(motif.name)}`,
        ...people("aka", motif.aka),
        // Required by the schema, so it's written even when empty.
        `description: ${scalar(motif.description ?? "")}`,
        ...literal("notes", motif.notes)
    ];
    return `${lines.join("\n")}\n`;
};

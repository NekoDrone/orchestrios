#!/usr/bin/env node
/**
 * Import tracks from a Songbook-style tracks CSV (e.g. `data/arr_tracks.csv`)
 * into `/data/tracks/<release>/<slug>.yaml`.
 *
 * Only metadata is imported: title, order, duration and credits. Everything
 * else the sheet says (type, usage, notes, album appearances and its motif
 * tags) is copied into a comment header on each file as a reference — the
 * motif tags are known to be unreliable, so they are never written as data.
 *
 * Existing files are left alone unless `--force` is passed, so re-running the
 * import never clobbers motifs you've tagged by hand.
 *
 * The schema this emits against lives in `/src/lib/types/data/track.ts` — if
 * the two disagree, that wins.
 *
 * Sheets differ slightly: some number tracks `2.0 - 01` (patch included),
 * others plain `1`. For the latter, pass `--release <slug>` to say which
 * release they belong to. Columns a sheet doesn't have are treated as empty.
 *
 * Usage: pnpm data:tracks:import <csv> [--release <slug>] [--dry-run] [--force]
 */

import {
    existsSync,
    globSync,
    mkdirSync,
    readFileSync,
    writeFileSync
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsvRecords } from "./lib/csv.mjs";
import { kebab } from "./lib/slug.mjs";
import { trackToYaml } from "./lib/yaml.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = join(root, "data");
const rel = (path) => relative(root, path);

// --- arguments ---------------------------------------------------------------

const args = process.argv.slice(2);
const usage =
    "usage: pnpm data:tracks:import <csv> [--release <slug>] [--dry-run] [--force]";

// `--release` takes a value, either `--release <slug>` or `--release=<slug>`.
let releaseOverride;
const positional = [];
const flags = new Set();
for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--release") {
        releaseOverride = args[++i];
    } else if (a.startsWith("--release=")) {
        releaseOverride = a.slice("--release=".length);
    } else if (a.startsWith("--")) {
        flags.add(a);
    } else {
        positional.push(a);
    }
}
const [csvPath] = positional;
const dryRun = flags.has("--dry-run");
const force = flags.has("--force");

if (
    !csvPath ||
    (args.some((a) => a.startsWith("--release")) && !releaseOverride)
) {
    console.error(usage);
    process.exit(1);
}

// --- lookups -----------------------------------------------------------------

/** Release slugs from `/data/releases.yaml`, e.g. `2.10_a-realm-awoken`. */
const releaseSlugs = readFileSync(join(dataDir, "releases.yaml"), "utf8")
    .split("\n")
    .map((line) => line.match(/^-\s*slug:\s*(\S+)/)?.[1])
    .filter(Boolean);

if (releaseOverride && !releaseSlugs.includes(releaseOverride)) {
    console.error(
        `--release "${releaseOverride}" is not a slug in data/releases.yaml.`
    );
    process.exit(1);
}

/** Sheet patch prefix (`2.1`) → release slug (`2.10_a-realm-awoken`). */
const releaseFor = (major, minor) => {
    const prefix = `${major}.${minor.padEnd(2, "0")}_`;
    return releaseSlugs.find((slug) => slug.startsWith(prefix));
};

/** Every track already on disk, by slug — slugs are global, not per release. */
const existingBySlug = new Map(
    globSync(["data/tracks/*/*.yaml", "data/tracks/*.yaml"], { cwd: root }).map(
        (path) => [
            path
                .split("/")
                .at(-1)
                .replace(/\.ya?ml$/, ""),
            join(root, path)
        ]
    )
);

// --- field parsing -----------------------------------------------------------

/**
 * Collapse whitespace; a cell of only spaces counts as empty. A column the
 * sheet doesn't have at all comes through as `undefined` — also empty.
 */
const clean = (s = "") => s.replace(/\s+/g, " ").trim();

const list = (s) => clean(s).split(",").map(clean).filter(Boolean);

/** `2.0 - 01` → { major, minor, number }; tolerates stray spaces. */
const TRACK_NUMBER = /^(\d+)\.(\d+)\s*-\s*(\d+)$/;

/** A bare `12`, for sheets that leave the patch out — needs `--release`. */
const PLAIN_TRACK_NUMBER = /^\d+$/;

/** `05:11` → `5:11`, matching how timestamps are written elsewhere. */
const DURATION = /^(\d+):(\d{2})$/;

// --- import ------------------------------------------------------------------

const records = parseCsvRecords(readFileSync(csvPath, "utf8"));
const source = rel(join(process.cwd(), csvPath));

const warnings = [];
const warn = (line, title, message) =>
    warnings.push(`  line ${line}${title ? ` (${title})` : ""}: ${message}`);

const claimed = new Map(); // slug → line, for collisions within this CSV
const counts = { written: 0, kept: 0, skipped: 0 };

for (const { line, fields: f } of records) {
    const number = clean(f["Track Number"]);
    const title = clean(f["Track Name"]).replace(/^"(.*)"$/, "$1");

    // Section dividers like `2.1 - 000 A Realm Awoken` have no title.
    if (!title) continue;

    const skip = (message) => {
        warn(line, title, `${message} — skipped.`);
        counts.skipped++;
    };

    let release;
    let order;
    const numberMatch = number.match(TRACK_NUMBER);
    if (numberMatch) {
        const [, major, minor, n] = numberMatch;
        order = n;
        release = releaseOverride ?? releaseFor(major, minor);
        if (!release) {
            skip(`no release in releases.yaml for patch ${major}.${minor}`);
            continue;
        }
    } else if (PLAIN_TRACK_NUMBER.test(number)) {
        if (!releaseOverride) {
            skip(
                `track number "${number}" has no patch — pass --release <slug>`
            );
            continue;
        }
        order = number;
        release = releaseOverride;
    } else {
        skip(`no usable track number ("${number}")`);
        continue;
    }

    const composers = list(f["Composer"]);
    if (!composers.length) {
        skip("no composer (the schema requires at least one)");
        continue;
    }

    const durationMatch = clean(f["Duration"]).match(DURATION);
    if (!durationMatch) {
        skip(`unreadable duration ("${f["Duration"]}")`);
        continue;
    }
    const duration = `${Number(durationMatch[1])}:${durationMatch[2]}`;

    const slug = kebab(title);
    const target = join(dataDir, "tracks", release, `${slug}.yaml`);

    if (claimed.has(slug)) {
        skip(
            `slug "${slug}" already used by line ${claimed.get(slug)} of this CSV`
        );
        continue;
    }
    claimed.set(slug, line);

    const existing = existingBySlug.get(slug);
    if (existing && existing !== target) {
        skip(`slug "${slug}" already exists at ${rel(existing)}`);
        continue;
    }
    if (existing && !force) {
        counts.kept++;
        continue;
    }

    // Everything we don't import as data, kept as a reference for tidying.
    const sheet = [
        ["type", clean(f["Type"])],
        ["usage", clean(f["Usage"])],
        ["notes", clean(f["Notes"])],
        ["motifs originating here", clean(f["Motifs from this piece"])],
        ["motifs used", clean(f["Motifs/themes used"])],
        ["orchestral", clean(f["Orchestral"])],
        ["concert", clean(f["Concert"])],
        ["remix", clean(f["Remix?"])],
        ["the primals", clean(f["The Primals"])],
        ["the primals live", clean(f["The Primals Live"])],
        ["appears later", clean(f["Appears Later?"])]
    ].filter(([, value]) => value);

    const banner = [
        `Imported from ${source} line ${line} (${number}).`,
        ...(sheet.length
            ? [
                  "Sheet notes below are unverified (motifs especially) — tidy, then",
                  "delete this header.",
                  ...sheet.map(([key, value]) => `  ${key}: ${value}`)
              ]
            : [])
    ];

    const yaml = trackToYaml(
        {
            title,
            composers,
            arrangers: list(f["Arranger"]),
            lyricists: list(f["Lyricist"]),
            performers: list(f["Performer"]),
            order: Number(order),
            duration
        },
        { banner }
    );

    if (dryRun) {
        console.log(`--- ${rel(target)} ---\n${yaml}`);
    } else {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, yaml);
    }
    counts.written++;
}

// --- report ------------------------------------------------------------------

const verb = dryRun ? "would write" : "wrote";
console.log(
    `${verb} ${counts.written}, kept ${counts.kept} existing` +
        `${force ? "" : " (--force to overwrite)"}, skipped ${counts.skipped}.`
);
if (warnings.length) console.log(`\nwarnings:\n${warnings.join("\n")}`);
if (!dryRun && counts.written) console.log("\nrun `pnpm dev` to validate.");

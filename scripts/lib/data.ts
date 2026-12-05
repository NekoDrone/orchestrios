/// <reference types="node" />
/**
 * Read-only views over `/data`, for the interactive scripts to offer as
 * choices and check against. These are lenient: they read whatever is there
 * without validating it, because the site's own loader (`/src/lib/load.ts`) is
 * what enforces the schemas.
 */

import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { Releases } from "#/lib/types/data/releases";
import type { Release } from "#/lib/types/data/releases";
import { parse } from "yaml";

export const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const dataDir = join(root, "data");
export const rel = (path: string) => relative(root, path);

const readYaml = (path: string): unknown =>
    parse(readFileSync(path, "utf8")) ?? {};

const slugOf = (path: string) => basename(path).replace(/\.ya?ml$/, "");

const files = (pattern: string) =>
    globSync(pattern, { cwd: dataDir })
        .sort()
        .map((path) => join(dataDir, path));

type Loose = Record<string, unknown>;

const strings = (value: unknown): Array<string> =>
    Array.isArray(value)
        ? value.filter((v): v is string => typeof v === "string")
        : [];

export const loadReleases = (): Array<Release> =>
    Releases.parse(readYaml(join(dataDir, "releases.yaml")));

export interface TrackFile {
    slug: string;
    releaseSlug: string;
    path: string;
    modified: number;
    title: string;
    kind: string;
    order?: number;
    composers: Array<string>;
    arrangers: Array<string>;
    lyricists: Array<string>;
    performers: Array<string>;
    duration?: string;
    motifs: Array<{ motifSlug: string; origin: boolean; at: Array<string> }>;
}

export const loadTracks = (): Array<TrackFile> =>
    files("tracks/*/*.yaml").map((path) => {
        const raw = readYaml(path) as Loose;
        return {
            slug: slugOf(path),
            releaseSlug: basename(dirname(path)),
            path,
            modified: statSync(path).mtimeMs,
            title: String(raw.title ?? slugOf(path)),
            kind: String(raw.kind ?? "track"),
            order: typeof raw.order === "number" ? raw.order : undefined,
            composers: strings(raw.composers),
            arrangers: strings(raw.arrangers),
            lyricists: strings(raw.lyricists),
            performers: strings(raw.performers),
            duration:
                typeof raw.duration === "string" ? raw.duration : undefined,
            motifs: (Array.isArray(raw.motifs) ? raw.motifs : []).map(
                (m: Loose) => ({
                    motifSlug: String(m.motifSlug),
                    origin: m.origin === true,
                    at: strings(m.at)
                })
            )
        };
    });

export interface Named {
    slug: string;
    name: string;
    hint?: string;
}

export const loadMotifs = (): Array<Named> =>
    files("motifs/*.yaml").map((path) => {
        const raw = readYaml(path) as Loose;
        const aka = strings(raw.aka);
        return {
            slug: slugOf(path),
            name: String(raw.name ?? slugOf(path)),
            hint: aka.length ? `aka ${aka.join(", ")}` : undefined
        };
    });

export const loadActivities = (): Array<Named> =>
    files("activities/*/*.yaml").map((path) => {
        const raw = readYaml(path) as Loose;
        return {
            slug: slugOf(path),
            name: String(raw.name ?? slugOf(path)),
            hint: basename(dirname(path))
        };
    });

export const loadAlbums = (): Array<Named> =>
    existsSync(join(dataDir, "albums"))
        ? files("albums/*.yaml").map((path) => {
              const raw = readYaml(path) as Loose;
              return {
                  slug: slugOf(path),
                  name: String(raw.title ?? slugOf(path))
              };
          })
        : [];

export type Role = "composers" | "arrangers" | "lyricists" | "performers";

/**
 * Everyone credited anywhere, most-credited first — the same person can turn
 * up in several roles, so this pools them all.
 */
export const knownPeople = (tracks: Array<TrackFile>): Array<string> => {
    const counts = new Map<string, number>();
    for (const track of tracks) {
        for (const name of [
            ...track.composers,
            ...track.arrangers,
            ...track.lyricists,
            ...track.performers
        ]) {
            counts.set(name, (counts.get(name) ?? 0) + 1);
        }
    }
    return [...counts]
        .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
        .map(([name]) => name);
};

/**
 * The track a motif originates in, if one is marked — the schema allows at
 * most one per motif across all tracks. `except` skips a track being edited.
 */
export const originOf = (
    tracks: Array<TrackFile>,
    motifSlug: string,
    except?: string
): TrackFile | undefined =>
    tracks.find(
        (t) =>
            t.path !== except &&
            t.motifs.some((m) => m.motifSlug === motifSlug && m.origin)
    );

import {
    activitiesParsed,
    albumsParsed,
    motifsMap,
    motifsParsed,
    releasesParsed,
    tracksParsed
} from "#/lib/load";
import type { Release } from "#/lib/types/data/releases";
import { durationToNum } from "#/lib/utils";

type TrackRef = { slug: string; title: string; duration: string };
type Tally = { name: string; count: number };

export type SongbookStats = {
    counts: {
        tracks: number;
        motifs: number;
        activities: number;
        albums: number;
        composers: number;
        seconds: number;
    };
    longest?: TrackRef;
    shortest?: TrackRef;
    topComposer?: Tally;
    busiestRelease?: Tally;
    topMotif?: Tally & { slug: string };
    sharedCompositions: number;
    /** The newest release in `data/releases.yaml`, by patch number. */
    latestRelease?: Release;
};

const tally = (keys: Array<string>): Array<Tally> => {
    const counts = new Map<string, number>();
    keys.forEach((k) => counts.set(k, (counts.get(k) ?? 0) + 1));
    return [...counts]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};

const toRef = (t: (typeof tracksParsed)[number]): TrackRef => ({
    slug: t.slug,
    title: t.title,
    duration: t.duration
});

/** Release slugs start with their patch (`2.10_…`), so a numeric sort orders them. */
const latestRelease = (): Release | undefined => {
    const collator = new Intl.Collator(undefined, { numeric: true });
    return releasesParsed
        .filter((r) => /^\d/.test(r.slug))
        .toSorted((a, b) => collator.compare(a.slug, b.slug))
        .at(-1);
};

/**
 * Counts and superlatives for the landing page, worked out from our actual data.
 */
export const getSongbookStats = (): SongbookStats => {
    // Jingles still count towards motif tallies, but not as "tracks": a 4-second quest
    // fanfare shouldn't win "shortest track" or pad out the soundtrack's totals.
    const soundtrack = tracksParsed.filter((t) => t.kind !== "jingle");
    const released = soundtrack.filter((t) => t.release.slug !== "unreleased");
    const byLength = [...soundtrack].sort(
        (a, b) =>
            durationToNum(a.duration) - durationToNum(b.duration) ||
            a.title.localeCompare(b.title)
    );

    const composers = tally(soundtrack.flatMap((t) => t.composers));
    const releases = tally(released.map((t) => t.release.name));
    const motifs = tally(
        tracksParsed.flatMap((t) => [
            ...new Set(t.motifs.map((m) => m.motifSlug))
        ])
    ).filter((m) => motifsMap.has(m.name));

    const topMotif = motifs.at(0);

    return {
        counts: {
            tracks: soundtrack.length,
            motifs: motifsParsed.length,
            activities: activitiesParsed.length,
            albums: albumsParsed.length,
            composers: composers.length,
            seconds: soundtrack.reduce(
                (sum, t) => sum + durationToNum(t.duration),
                0
            )
        },
        longest:
            byLength.length > 1
                ? toRef(byLength[byLength.length - 1])
                : undefined,
        shortest: byLength.length > 1 ? toRef(byLength[0]) : undefined,
        topComposer: composers.at(0),
        busiestRelease: releases.length > 1 ? releases[0] : undefined,
        topMotif: topMotif && {
            slug: topMotif.name,
            name: motifsMap.get(topMotif.name)?.name ?? topMotif.name,
            count: topMotif.count
        },
        sharedCompositions: soundtrack.filter((t) => t.composers.length > 1)
            .length,
        latestRelease: latestRelease()
    };
};

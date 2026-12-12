import { motifsParsed, tracksParsed } from "#/lib/load";
import { err, ok } from "#/lib/result";
import type { Result } from "#/lib/result";
import { searchSongbook } from "#/lib/search/songbook";
import type { TrackMotif } from "#/lib/types/data/track";
import { compareTrackOrder } from "#/lib/utils/track-code";
import { sortTracksByRelease } from "#/lib/utils/track";

type ParsedTrack = (typeof tracksParsed)[number];
type ParsedMotif = (typeof motifsParsed)[number];

export type MotifAppearance = {
    track: ParsedTrack;
    entry: TrackMotif;
};

export type MotifSummary = {
    motif: ParsedMotif;
    appearances: Array<MotifAppearance>;
    origin?: MotifAppearance;
};

const releaseIndex = new Map(
    sortTracksByRelease(tracksParsed).map(([slug], i) => [slug, i])
);

const byCatalogue = (a: MotifAppearance, b: MotifAppearance) =>
    (releaseIndex.get(a.track.release.slug) ?? Infinity) -
        (releaseIndex.get(b.track.release.slug) ?? Infinity) ||
    compareTrackOrder(a.track, b.track);

export const motifSummaries: ReadonlyArray<MotifSummary> = motifsParsed.map(
    (motif) => {
        const appearances = tracksParsed
            .flatMap((track) =>
                track.motifs
                    .filter((entry) => entry.motifSlug === motif.slug)
                    .map((entry) => ({ track, entry }))
            )
            .sort(byCatalogue);
        const origin = appearances.find(({ entry }) => entry.origin);

        return { motif, appearances, origin };
    }
);

export const bySource = (a: MotifSummary, b: MotifSummary) => {
    const first = (s: MotifSummary) => s.origin ?? s.appearances.at(0);
    const fa = first(a);
    const fb = first(b);
    if (!fa || !fb) return fa ? -1 : fb ? 1 : 0;
    return byCatalogue(fa, fb);
};

export const sourceRelease = (s: MotifSummary) =>
    (s.origin ?? s.appearances.at(0))?.track.release;

export const getMotifSummaries = ({
    query = ""
}: { query?: string } = {}): Array<MotifSummary> => {
    if (query.trim() === "") return [...motifSummaries];

    const matching = new Set(
        searchSongbook(query, { kinds: ["motif"] }).map((hit) => hit.doc.slug)
    );
    return motifSummaries.filter(({ motif }) => matching.has(motif.slug));
};

export const getMotifSummaryBySlug = (
    slug: string
): Result<MotifSummary, string> => {
    const summary = motifSummaries.find(({ motif }) => motif.slug === slug);
    if (!summary) return err(`Could not find motif from given slug: ${slug}`);
    return ok(summary);
};

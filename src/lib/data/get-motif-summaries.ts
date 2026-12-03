import { motifsParsed, tracksParsed } from "#/lib/load";
import { err, ok } from "#/lib/result";
import type { Result } from "#/lib/result";
import { searchSongbook } from "#/lib/search/songbook";
import type { TrackMotif } from "#/lib/types/data/track";
import { compareTrackOrder } from "#/lib/utils/track-code";
import { sortTracksByRelease } from "#/lib/utils/track";

type ParsedTrack = (typeof tracksParsed)[number];
type ParsedMotif = (typeof motifsParsed)[number];

/** One place a motif is heard: the track, and the track's own entry for the motif. */
export type MotifAppearance = {
    track: ParsedTrack;
    entry: TrackMotif;
};

export type MotifSummary = {
    motif: ParsedMotif;
    /** Every track the motif is heard in, in catalogue order (release, then track number). */
    appearances: Array<MotifAppearance>;
    /** The appearance flagged as the motif's origin, if one has been tagged. */
    origin?: MotifAppearance;
};

/** Each release's position in release order, among releases that have tracks. */
const releaseIndex = new Map(
    sortTracksByRelease(tracksParsed).map(([slug], i) => [slug, i])
);

const byCatalogue = (a: MotifAppearance, b: MotifAppearance) =>
    (releaseIndex.get(a.track.release.slug) ?? Infinity) -
        (releaseIndex.get(b.track.release.slug) ?? Infinity) ||
    compareTrackOrder(a.track, b.track);

/** All motifs with their appearances resolved. The data is static, so this is built once. */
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

/**
 * Orders motifs by where their source sits in the catalogue. A motif with no source tagged
 * goes by its earliest appearance instead, and one heard nowhere yet goes last.
 */
export const bySource = (a: MotifSummary, b: MotifSummary) => {
    const first = (s: MotifSummary) => s.origin ?? s.appearances.at(0);
    const fa = first(a);
    const fb = first(b);
    if (!fa || !fb) return fa ? -1 : fb ? 1 : 0;
    return byCatalogue(fa, fb);
};

/**
 * The release a motif's source track came out in, going by its earliest appearance when no
 * source is tagged (as `bySource` does). Undefined for a motif heard nowhere yet.
 */
export const sourceRelease = (s: MotifSummary) =>
    (s.origin ?? s.appearances.at(0))?.track.release;

/**
 * The motifs a non-blank `query` finds, or every motif for a blank one. Order is left to
 * the caller; the search narrows the list rather than ranking it.
 */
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

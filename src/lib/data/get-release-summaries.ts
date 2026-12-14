import { bySource, motifSummaries } from "#/lib/data/get-motif-summaries";
import type { MotifSummary } from "#/lib/data/get-motif-summaries";
import { activitiesParsed, releasesParsed, tracksParsed } from "#/lib/load";
import type { Release } from "#/lib/types/data/releases";
import { err, ok } from "#/lib/result";
import type { Result } from "#/lib/result";
import { releasePatchLabel } from "#/lib/utils/release";
import { compareTrackOrder } from "#/lib/utils/track-code";

type ParsedTrack = (typeof tracksParsed)[number];
type ParsedActivity = (typeof activitiesParsed)[number];

export type ReleaseSummary = {
    release: Release;
    tracks: Array<ParsedTrack>;
    jingles: Array<ParsedTrack>;
    sources: Array<MotifSummary>;
    activities: Array<ParsedActivity>;
};

export type ExpansionSection = {
    expansion: Release;
    releases: Array<ReleaseSummary>;
};

const collator = new Intl.Collator(undefined, {
    sensitivity: "base",
    numeric: true
});

export const byPatch = (a: ReleaseSummary, b: ReleaseSummary) =>
    collator.compare(a.release.slug, b.release.slug);

export const byName = (a: ReleaseSummary, b: ReleaseSummary) =>
    collator.compare(a.release.name, b.release.name);

export const byTrackCount = (a: ReleaseSummary, b: ReleaseSummary) =>
    b.tracks.length - a.tracks.length || byPatch(a, b);

export const releaseSummaries: ReadonlyArray<ReleaseSummary> = releasesParsed
    .map((release) => {
        const filed = tracksParsed
            .filter((t) => t.release.slug === release.slug)
            .sort(compareTrackOrder);
        return {
            release,
            tracks: filed.filter((t) => t.kind !== "jingle"),
            jingles: filed.filter((t) => t.kind === "jingle"),
            sources: motifSummaries
                .filter((s) => s.origin?.track.release.slug === release.slug)
                .sort(bySource),
            activities: activitiesParsed
                .filter((a) => a.release.slug === release.slug)
                .sort((a, b) => collator.compare(a.name, b.name))
        };
    })
    .sort(byPatch);

export const majorOf = (release: Release) => /^(\d+)\./.exec(release.slug)?.[1];

export const getReleaseSummaryBySlug = (
    slug: string
): Result<ReleaseSummary, string> => {
    const summary = releaseSummaries.find((s) => s.release.slug === slug);
    if (!summary) return err(`Could not find release from given slug: ${slug}`);
    return ok(summary);
};

export const expansionOf = (release: Release): Release | undefined => {
    const major = majorOf(release);
    const expansion = releaseSummaries.find(
        (s) => majorOf(s.release) === major
    )?.release;
    return expansion?.slug === release.slug ? undefined : expansion;
};

export const getReleaseSummaries = ({
    query = ""
}: { query?: string } = {}): Array<ReleaseSummary> => {
    const q = query.trim().toLowerCase();
    if (q === "") return [...releaseSummaries];

    return releaseSummaries.filter(({ release }) =>
        [
            release.name,
            release.shorthand,
            releasePatchLabel(release),
            String(release.year)
        ].some((field) => field.toLowerCase().includes(q))
    );
};

export const getExpansionSections = ({
    query = ""
}: { query?: string } = {}): Array<ExpansionSection> =>
    [
        ...Map.groupBy(
            getReleaseSummaries({ query }).sort(byPatch),
            (s) => majorOf(s.release) ?? s.release.slug
        )
    ].map(([major, releases]) => ({
        expansion:
            releaseSummaries.find((s) => majorOf(s.release) === major)
                ?.release ?? releases[0].release,
        releases
    }));

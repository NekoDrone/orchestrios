import { compareTrackOrder } from "#/lib/utils/track-code";
import {
    activitiesMap,
    activitiesParsed,
    releasesParsed,
    tracksParsed
} from "#/lib/load";
import { err, ok } from "#/lib/result";
import type { Result } from "#/lib/result";
import { searchSongbook } from "#/lib/search/songbook";
import { Activity } from "#/lib/types/data/activity";

type ParsedTrack = (typeof tracksParsed)[number];
type ParsedActivity = (typeof activitiesParsed)[number];
export type ActivityType = Activity["type"];

/** One track heard in an activity, with what the track's own entry says about where. */
export type ActivityTrack = {
    track: ParsedTrack;
    /** Notes from every `playsIn` entry the track has for this activity, e.g. "Boss 1". */
    notes: Array<string>;
};

export type ActivitySummary = {
    activity: ParsedActivity;
    parent?: ParsedActivity;
    /** Every track heard in the activity, in catalogue order (release, then track number). */
    tracks: Array<ActivityTrack>;
};

export type ActivitySection = {
    type: ActivityType;
    activities: Array<ActivitySummary>;
};

/** Types in the order the schema lists them, which is the order the page shows them in. */
export const ACTIVITY_TYPES: ReadonlyArray<ActivityType> =
    Activity.shape.type.options;

const releaseIndex = new Map(releasesParsed.map((r, i) => [r.slug, i]));
const byRelease = (
    a: { release: { slug: string } },
    b: { release: { slug: string } }
) =>
    (releaseIndex.get(a.release.slug) ?? Infinity) -
    (releaseIndex.get(b.release.slug) ?? Infinity);

const collator = new Intl.Collator(undefined, {
    sensitivity: "base",
    numeric: true
});

/** Release first, then name: the order activities take inside a type. */
export const byReleaseThenName = (a: ActivitySummary, b: ActivitySummary) =>
    byRelease(a.activity, b.activity) ||
    collator.compare(a.activity.name, b.activity.name);

export const byName = (a: ActivitySummary, b: ActivitySummary) =>
    collator.compare(a.activity.name, b.activity.name);

/** Most tracks first; ties go by name. */
export const byTrackCount = (a: ActivitySummary, b: ActivitySummary) =>
    b.tracks.length - a.tracks.length || byName(a, b);

/** All activities with their tracks resolved. The data is static, so this is built once. */
export const activitySummaries: ReadonlyArray<ActivitySummary> =
    activitiesParsed.map((activity) => {
        const tracks = tracksParsed
            .flatMap((track) => {
                const entries = track.playsIn.filter(
                    (p) => p.activitySlug === activity.slug
                );
                if (entries.length === 0) return [];
                const notes = entries.flatMap((e) => (e.note ? [e.note] : []));
                return [{ track, notes }];
            })
            .sort(
                (a, b) =>
                    byRelease(a.track, b.track) ||
                    compareTrackOrder(a.track, b.track)
            );
        const parent = activity.parentActivitySlug
            ? activitiesMap.get(activity.parentActivitySlug)
            : undefined;

        return { activity, parent, tracks };
    });

export const getActivitySummaryBySlug = (
    slug: string
): Result<ActivitySummary, string> => {
    const summary = activitySummaries.find(
        ({ activity }) => activity.slug === slug
    );
    if (!summary)
        return err(`Could not find activity from given slug: ${slug}`);
    return ok(summary);
};

/**
 * The activities a non-blank `query` finds, or every activity for a blank one. Order is
 * left to the caller; the search narrows the list rather than ranking it.
 */
export const getActivitySummaries = ({
    query = ""
}: { query?: string } = {}): Array<ActivitySummary> => {
    if (query.trim() === "") return [...activitySummaries];

    const matching = new Set(
        searchSongbook(query, { kinds: ["activity"] }).map(
            (hit) => hit.doc.slug
        )
    );
    return activitySummaries.filter(({ activity }) =>
        matching.has(activity.slug)
    );
};

/**
 * The type-grouped sections of the activities page, in schema order, each sorted by
 * release and then name. Groups left empty are dropped, so the list and the spine that
 * indexes it both read from here and cannot disagree on what exists.
 */
export const getActivitySections = ({
    query = ""
}: { query?: string } = {}): Array<ActivitySection> => {
    const groups = Map.groupBy(
        getActivitySummaries({ query }),
        (s) => s.activity.type
    );
    return ACTIVITY_TYPES.flatMap((type) => {
        const activities = groups.get(type);
        return activities
            ? [{ type, activities: activities.sort(byReleaseThenName) }]
            : [];
    });
};

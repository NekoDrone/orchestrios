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

export type ActivityTrack = {
    track: ParsedTrack;
    notes: Array<string>;
};

/** An activity directly inside another, e.g. a sanctuary within a zone. */
export type ActivityChild = {
    activity: ParsedActivity;
    trackCount: number;
};

export type ActivitySummary = {
    activity: ParsedActivity;
    parent?: ParsedActivity;
    /** Activities whose parent is this one, by name. Only one level down. */
    children: Array<ActivityChild>;
    tracks: Array<ActivityTrack>;
};

export type ActivitySection = {
    type: ActivityType;
    activities: Array<ActivitySummary>;
};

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

export const byReleaseThenName = (a: ActivitySummary, b: ActivitySummary) =>
    byRelease(a.activity, b.activity) ||
    collator.compare(a.activity.name, b.activity.name);

export const byName = (a: ActivitySummary, b: ActivitySummary) =>
    collator.compare(a.activity.name, b.activity.name);

export const byTrackCount = (a: ActivitySummary, b: ActivitySummary) =>
    b.tracks.length - a.tracks.length || byName(a, b);

/** How many tracks play in each activity, counting a track once however many entries it has. */
const trackCountBySlug = (() => {
    const res = new Map<string, number>();
    tracksParsed.forEach((track) =>
        new Set(track.playsIn.map((p) => p.activitySlug)).forEach((slug) =>
            res.set(slug, (res.get(slug) ?? 0) + 1)
        )
    );
    return res;
})();

const childrenByParent = (() => {
    const res = new Map<string, Array<ActivityChild>>();
    activitiesParsed.forEach((activity) => {
        if (!activity.parentActivitySlug) return;
        const siblings = res.get(activity.parentActivitySlug) ?? [];
        siblings.push({
            activity,
            trackCount: trackCountBySlug.get(activity.slug) ?? 0
        });
        res.set(activity.parentActivitySlug, siblings);
    });
    res.forEach((siblings) =>
        siblings.sort((a, b) =>
            collator.compare(a.activity.name, b.activity.name)
        )
    );
    return res;
})();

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

        const children = childrenByParent.get(activity.slug) ?? [];

        return { activity, parent, children, tracks };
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

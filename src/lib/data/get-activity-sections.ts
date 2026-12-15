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

export type ActivityChild = {
    activity: ParsedActivity;
    trackCount: number;
};

export type ActivitySummary = {
    activity: ParsedActivity;
    parent?: ParsedActivity;
    children: Array<ActivityChild>;
    tracks: Array<ActivityTrack>;
    allTracks: Array<ParsedTrack>;
    nestedCount: number;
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
    b.allTracks.length - a.allTracks.length || byName(a, b);

const childrenByParent = (() => {
    const res = new Map<string, Array<ParsedActivity>>();
    activitiesParsed.forEach((activity) => {
        if (!activity.parentActivitySlug) return;
        const siblings = res.get(activity.parentActivitySlug) ?? [];
        siblings.push(activity);
        res.set(activity.parentActivitySlug, siblings);
    });
    res.forEach((siblings) =>
        siblings.sort(
            (a, b) => byRelease(a, b) || collator.compare(a.name, b.name)
        )
    );
    return res;
})();

const directSummaries = new Map(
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

        return [activity.slug, { activity, parent, tracks }] as const;
    })
);

const subtreeTracks = (() => {
    const memo = new Map<string, Array<ParsedTrack>>();
    const collect = (slug: string): Array<ParsedTrack> => {
        const cached = memo.get(slug);
        if (cached) return cached;
        const own = directSummaries.get(slug)?.tracks ?? [];
        const seen = new Map(own.map(({ track }) => [track.slug, track]));
        (childrenByParent.get(slug) ?? []).forEach((child) =>
            collect(child.slug).forEach((track) => {
                if (!seen.has(track.slug)) seen.set(track.slug, track);
            })
        );
        const res = [...seen.values()];
        memo.set(slug, res);
        return res;
    };
    return collect;
})();

const nestedCountOf = (slug: string): number =>
    (childrenByParent.get(slug) ?? []).reduce(
        (acc, child) => acc + 1 + nestedCountOf(child.slug),
        0
    );

export const activitySummaries: ReadonlyArray<ActivitySummary> = [
    ...directSummaries.values()
].map((direct) => ({
    ...direct,
    children: (childrenByParent.get(direct.activity.slug) ?? []).map(
        (activity) => ({
            activity,
            trackCount: subtreeTracks(activity.slug).length
        })
    ),
    allTracks: subtreeTracks(direct.activity.slug),
    nestedCount: nestedCountOf(direct.activity.slug)
}));

const summariesBySlug = new Map(
    activitySummaries.map((s) => [s.activity.slug, s])
);

export const getChildSummaries = (
    summary: ActivitySummary
): Array<ActivitySummary> =>
    summary.children.flatMap(
        ({ activity }) => summariesBySlug.get(activity.slug) ?? []
    );

export const getActivitySummaryBySlug = (
    slug: string
): Result<ActivitySummary, string> => {
    const summary = summariesBySlug.get(slug);
    if (!summary)
        return err(`Could not find activity from given slug: ${slug}`);
    return ok(summary);
};

export const getActivitySummaries = ({
    query = ""
}: { query?: string } = {}): Array<ActivitySummary> => {
    if (query.trim() === "")
        return activitySummaries.filter(({ parent }) => !parent);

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

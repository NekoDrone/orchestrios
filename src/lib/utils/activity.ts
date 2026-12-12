import { activitiesMap, releasesParsed } from "#/lib/load";
import type { activitiesParsed } from "#/lib/load";
import { err, ok } from "#/lib/result";
import type { Result } from "#/lib/result";
import type { Release } from "#/lib/types/data/releases";

export const activityReleaseFromSlug = (
    slug: string
): Result<Release, string> => {
    const res = releasesParsed.find((v) => v.slug === slug);
    if (!res)
        return err(
            `could not find given activity's release. an activity must have a release. received ${slug}`
        );
    return ok(res);
};

export const activityTypeSectionId = (type: string): string =>
    `activity-type-${type}`;

export const activityAncestors = (activity: {
    parentActivitySlug?: string;
}): Array<(typeof activitiesParsed)[number]> => {
    const ancestors: Array<(typeof activitiesParsed)[number]> = [];
    let slug = activity.parentActivitySlug;
    while (slug !== undefined) {
        const parent = activitiesMap.get(slug);
        if (!parent) break;
        ancestors.unshift(parent);
        slug = parent.parentActivitySlug;
    }
    return ancestors;
};

import { SectionHead } from "#/components/misc/SectionHead";
import type { ActivityChild } from "#/lib/data/get-activity-sections";
import { ACTIVITY_TYPE_LABEL } from "#/lib/search/songbook";
import { releasePatchLabel } from "#/lib/utils/release";
import { Route } from "#/routes/_layout/activities/$activitySlug";
import { Link } from "@tanstack/react-router";

export const ActivityChildren = () => {
    const { children } = Route.useLoaderData();
    if (children.length === 0) return null;

    return (
        <section className="pt-16 pb-8" aria-label="Includes">
            {/* Follows Music, which is § I. */}
            <SectionHead label="Also includes" num={2} />
            <div
                className={
                    ROW_GRID +
                    " pb-3 border-b border-text/13 font-mono text-[10px] uppercase tracking-[0.28em] text-subtext-0 items-baseline"
                }
                aria-hidden="true"
            >
                <span>Activity</span>
                <span className="hidden md:block">Type</span>
                <span className="hidden md:block">Patch</span>
                <span className="text-right">Tracks</span>
            </div>
            <ol className="list-none m-0 p-0 divide-y divide-overlay-0">
                {children.map((child) => (
                    <Row key={child.activity.slug} child={child} />
                ))}
            </ol>
        </section>
    );
};

const ROW_GRID =
    "grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_120px_64px_56px] gap-x-5 pl-2 -ml-2";

const Row = ({ child: { activity, trackCount } }: { child: ActivityChild }) => {
    const blurb = activity.description ?? activity.flavorText;

    return (
        <li className={ROW_GRID + " gap-y-1 items-baseline py-3.5"}>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
                <Link
                    to="/activities/$activitySlug"
                    params={{ activitySlug: activity.slug }}
                    className="font-serif text-[20px] leading-tight hover:text-accent transition-colors"
                >
                    {activity.name}
                </Link>
                {blurb && (
                    <span className="italic text-[15px] text-subtext-1">
                        {blurb}
                    </span>
                )}
            </div>
            <span className="hidden md:block font-mono text-[11px] uppercase tracking-[0.2em] text-subtext-0">
                {ACTIVITY_TYPE_LABEL[activity.type]}
            </span>
            <span
                className="hidden md:block font-mono text-[12px] tabular-nums text-subtext-1"
                title={activity.release.name}
            >
                {releasePatchLabel(activity.release)}
            </span>
            <span className="font-mono text-[12px] tabular-nums text-subtext-1 text-right">
                {trackCount}
            </span>
        </li>
    );
};

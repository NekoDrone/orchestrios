import {
    ACTIVITY_ROW_GRID,
    ActivityRow
} from "#/components/activities/ActivityRow";
import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { activitySummaries } from "#/lib/data/get-activity-sections";
import { Route } from "#/routes/_layout/releases/$releaseSlug";

/** The activities this release introduced. */
export const ReleaseActivities = () => {
    const { release, activities } = Route.useLoaderData();
    const summaries = activities.flatMap(
        (a) => activitySummaries.find((s) => s.activity.slug === a.slug) ?? []
    );

    return (
        <section className="pt-20 pb-8" aria-label="Activities">
            <SectionHead label="Activities" num={3} />
            {summaries.length === 0 ? (
                <SubmitChangeCallout prompt="Know of one?">
                    No activity introduced in {release.name} has been catalogued
                    yet.
                </SubmitChangeCallout>
            ) : (
                <>
                    <div
                        className={
                            ACTIVITY_ROW_GRID +
                            " text-[10px] tracking-[0.28em] uppercase pb-[12px] border-b border-text/13 font-mono text-subtext-0 items-baseline"
                        }
                        aria-hidden="true"
                    >
                        <span>Activity</span>
                        <span>Music</span>
                        <span>Version</span>
                        <span className="text-right">Tracks</span>
                        <span />
                    </div>
                    <ul className="divide-y divide-overlay-0 list-none m-0 p-0">
                        {summaries.map((s) => (
                            <ActivityRow key={s.activity.slug} summary={s} />
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
};

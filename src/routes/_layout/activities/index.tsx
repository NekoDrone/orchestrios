import { seo } from "#/lib/seo";
import {
    ACTIVITY_ROW_GRID,
    ActivityRow
} from "#/components/activities/ActivityRow";
import { ByActivityType } from "#/components/activities/ByActivityType";
import { CountUp } from "#/components/animated/CountUp";
import { PageWrapper } from "#/components/page/PageWrapper";
import { Toolbar } from "#/components/page/Toolbar";
import {
    byName,
    byTrackCount,
    getActivitySections,
    getActivitySummaries
} from "#/lib/data/get-activity-sections";
import { activitiesParsed } from "#/lib/load";
import type { Enumify } from "#/lib/utils";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";

export const Route = createFileRoute("/_layout/activities/")({
    head: () =>
        seo({
            title: "Activities",
            kind: "FFXIV music",
            description:
                "Final Fantasy XIV's cities, dungeons, trials, menus and more, and the music that plays in each one.",
            path: "/activities"
        }),
    component: RouteComponent
});

const ActivitySortStrategy = {
    TYPE: "Type",
    NAME: "Name",
    COUNT: "Count"
} as const;
type ActivitySortStrategy = Enumify<typeof ActivitySortStrategy>;

function RouteComponent() {
    const [query, setQuery] = useState("");
    const [sortStrategy, setSortStrategy] = useState<ActivitySortStrategy>(
        ActivitySortStrategy.TYPE
    );

    const deferredQuery = useDeferredValue(query);
    const sections = useMemo(
        () => getActivitySections({ query: deferredQuery }),
        [deferredQuery]
    );
    const flat = useMemo(() => {
        const summaries = getActivitySummaries({ query: deferredQuery });
        switch (sortStrategy) {
            case ActivitySortStrategy.NAME:
                return summaries.sort(byName);
            case ActivitySortStrategy.COUNT:
                return summaries.sort(byTrackCount);
            case ActivitySortStrategy.TYPE:
                return [];
        }
    }, [deferredQuery, sortStrategy]);
    const searching = deferredQuery.trim() !== "";
    const activitiesCount = sections.reduce(
        (acc, { activities }) =>
            acc +
            activities.reduce(
                (n, { nestedCount }) => n + 1 + (searching ? 0 : nestedCount),
                0
            ),
        0
    );

    const total = activitiesParsed.length;
    const grouped = sortStrategy === ActivitySortStrategy.TYPE;

    return (
        <PageWrapper variant="half">
            <section className="pt-8 max-w-[1080px]">
                <p className="font-light font-sans text-info uppercase tracking-[0.42em] text-[11px] m-0">
                    Sorted by
                </p>
                <h1 className="font-medium text-[42px] tracking-wide">
                    Activities
                </h1>
                <p className="text-[18px] text-subtext max-w-xl">
                    {total === 1 ? "There is" : "There are"}{" "}
                    <CountUp
                        to={total}
                        className="text-info underline"
                        duration={1}
                        startOnView={false}
                    />{" "}
                    {total === 1
                        ? "place that plays"
                        : "different places that play"}{" "}
                    the soundtrack.
                </p>
                <Toolbar
                    query={query}
                    setQuery={setQuery}
                    sortStrategy={sortStrategy}
                    setSortStrategy={setSortStrategy}
                    sortOptions={Object.values(ActivitySortStrategy)}
                    defaultSort={ActivitySortStrategy.TYPE}
                    placeholder="Search by name, type, or release"
                    searchLabel="Search activities"
                    noun={{ singular: "activity", plural: "activities" }}
                    numberFound={activitiesCount}
                />
            </section>

            <div className="pt-7">
                <div>
                    <div
                        className={
                            ACTIVITY_ROW_GRID +
                            " text-[10px] tracking-[0.28em] uppercase pb-[12px] border-b border-text/13 font-mono text-subtext items-baseline mb-6"
                        }
                        aria-hidden="true"
                    >
                        <span>Activity</span>
                        <span className="hidden md:block">Music</span>
                        <span className="hidden md:block">Version</span>
                        <span className="text-right">Tracks</span>
                        <span />
                    </div>
                    {activitiesCount === 0 ? (
                        <p className="italic text-[17px] text-subtext pl-3">
                            No activity answers to “{deferredQuery.trim()}”.
                        </p>
                    ) : grouped ? (
                        <AnimatePresence initial={true}>
                            {sections.map((section) => (
                                <ByActivityType
                                    key={section.type}
                                    section={section}
                                    nested={!searching}
                                />
                            ))}
                        </AnimatePresence>
                    ) : (
                        <motion.ul
                            key={sortStrategy}
                            className="divide-y divide-overlay list-none m-0 p-0"
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                        >
                            {flat.map((s) => (
                                <ActivityRow
                                    key={s.activity.slug}
                                    summary={s}
                                    nested={!searching}
                                />
                            ))}
                        </motion.ul>
                    )}
                </div>
            </div>
        </PageWrapper>
    );
}

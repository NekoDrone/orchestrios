import { seo } from "#/lib/seo";
import { CountUp } from "#/components/animated/CountUp";
import { PageWrapper } from "#/components/page/PageWrapper";
import { Toolbar } from "#/components/page/Toolbar";
import { ByExpansion } from "#/components/releases/ByExpansion";
import { RELEASE_ROW_GRID, ReleaseRow } from "#/components/releases/ReleaseRow";
import {
    byName,
    byTrackCount,
    getExpansionSections,
    getReleaseSummaries,
    releaseSummaries
} from "#/lib/data/get-release-summaries";
import type { Enumify } from "#/lib/utils";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";

export const Route = createFileRoute("/_layout/releases/")({
    head: () =>
        seo({
            title: "Releases",
            kind: "FFXIV music",
            description:
                "Final Fantasy XIV's soundtrack, patch by patch: the tracks, motifs and activities each expansion and patch introduced.",
            path: "/releases"
        }),
    component: RouteComponent
});

const ReleaseSortStrategy = {
    EXPANSION: "Expansion",
    NAME: "Name",
    COUNT: "Count"
} as const;
type ReleaseSortStrategy = Enumify<typeof ReleaseSortStrategy>;

function RouteComponent() {
    const [query, setQuery] = useState("");
    const [sortStrategy, setSortStrategy] = useState<ReleaseSortStrategy>(
        ReleaseSortStrategy.EXPANSION
    );

    const deferredQuery = useDeferredValue(query);
    const sections = useMemo(
        () => getExpansionSections({ query: deferredQuery }),
        [deferredQuery]
    );
    const flat = useMemo(() => {
        const summaries = getReleaseSummaries({ query: deferredQuery });
        switch (sortStrategy) {
            case ReleaseSortStrategy.NAME:
                return summaries.sort(byName);
            case ReleaseSortStrategy.COUNT:
                return summaries.sort(byTrackCount);
            case ReleaseSortStrategy.EXPANSION:
                return [];
        }
    }, [deferredQuery, sortStrategy]);
    const releasesCount = sections.reduce(
        (acc, { releases }) => acc + releases.length,
        0
    );

    const total = releaseSummaries.length;
    const first = releaseSummaries.at(0)?.release;
    const last = releaseSummaries.at(-1)?.release;
    const grouped = sortStrategy === ReleaseSortStrategy.EXPANSION;

    return (
        <PageWrapper variant="half">
            <section className="pt-8 max-w-[1080px]">
                <p className="font-light font-sans text-info uppercase tracking-[0.42em] text-[11px] m-0">
                    Sorted by
                </p>
                <h1 className="font-medium text-[42px] tracking-wide">
                    Releases
                </h1>
                <p className="text-[18px] text-subtext max-w-xl">
                    The soundtrack spans{" "}
                    <CountUp
                        to={total}
                        className="text-info underline"
                        duration={1}
                        startOnView={false}
                    />{" "}
                    {total === 1 ? "release" : "releases"}
                    {first && last && first !== last
                        ? `, from ${first.year} to ${last.year}.`
                        : "."}
                </p>
                <Toolbar
                    query={query}
                    setQuery={setQuery}
                    sortStrategy={sortStrategy}
                    setSortStrategy={setSortStrategy}
                    sortOptions={Object.values(ReleaseSortStrategy)}
                    defaultSort={ReleaseSortStrategy.EXPANSION}
                    placeholder="Search by name, patch, or year"
                    searchLabel="Search releases"
                    noun={{ singular: "release", plural: "releases" }}
                    numberFound={releasesCount}
                />
            </section>

            <div className="pt-7">
                <div>
                    <div
                        className={
                            RELEASE_ROW_GRID +
                            " text-[10px] tracking-[0.28em] uppercase pb-[12px] border-b border-text/13 font-mono text-subtext items-baseline mb-6"
                        }
                        aria-hidden="true"
                    >
                        <span>Patch</span>
                        <span>Release</span>
                        <span className="hidden md:block">Year</span>
                        <span className="text-right">Tracks</span>
                        <span className="hidden md:block text-right">
                            Motifs
                        </span>
                        <span className="hidden md:block text-right">
                            Places
                        </span>
                        <span />
                    </div>
                    {releasesCount === 0 ? (
                        <p className="italic text-[17px] text-subtext pl-3">
                            No release answers to “{deferredQuery.trim()}”.
                        </p>
                    ) : grouped ? (
                        <AnimatePresence initial={true}>
                            {sections.map((section) => (
                                <ByExpansion
                                    key={section.expansion.slug}
                                    section={section}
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
                                <ReleaseRow key={s.release.slug} summary={s} />
                            ))}
                        </motion.ul>
                    )}
                </div>
            </div>
        </PageWrapper>
    );
}

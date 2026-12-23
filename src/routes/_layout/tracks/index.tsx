import { seo } from "#/lib/seo";
import { CountUp } from "#/components/animated/CountUp";
import { PageWrapper } from "#/components/page/PageWrapper";
import { SectionSpine } from "#/components/page/SectionSpine";
import { SortStrategy, Toolbar } from "#/components/page/Toolbar";
import { ByRelease } from "#/components/tracks/TracksSection/ByRelease";
import { getReleaseSections } from "#/lib/data/get-release-sections";
import type { ReleaseSection } from "#/lib/data/get-release-sections";
import { releasesParsed, tracksParsed } from "#/lib/load";
import { releaseMajor, releaseSectionId } from "#/lib/utils/release";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";

export const Route = createFileRoute("/_layout/tracks/")({
    head: () =>
        seo({
            title: "Tracks",
            kind: "FFXIV music",
            description:
                "Every Final Fantasy XIV track in the songbook, by release: composers, where each plays in game, and the motifs it carries.",
            path: "/tracks"
        }),
    component: RouteComponent
});

function RouteComponent() {
    const [query, setQuery] = useState("");
    const [originsOnly, setOriginsOnly] = useState(false);
    const [sortStrategy, setSortStrategy] = useState<SortStrategy>(
        SortStrategy.RELEASE
    );

    const deferredQuery = useDeferredValue(query);
    const sections = useMemo(
        () => getReleaseSections({ originsOnly, query: deferredQuery }),
        [originsOnly, deferredQuery]
    );

    const spineEntries = useMemo(() => {
        const firstByMajor = new Map<string, ReleaseSection["release"]>();
        for (const { release } of sections) {
            const major = releaseMajor(release);
            if (!firstByMajor.has(major)) firstByMajor.set(major, release);
        }
        return [...firstByMajor].map(([major, first]) => ({
            id: releaseSectionId(first.slug),
            label: `${major}.0`,
            name:
                releasesParsed.find((r) => releaseMajor(r) === major)?.name ??
                first.name
        }));
    }, [sections]);
    const tracksCount = sections.reduce(
        (acc, { tracks }) => acc + tracks.length,
        0
    );

    return (
        <PageWrapper variant="half">
            <section className="pt-8 max-w-[1080px]">
                <p className="font-light font-sans text-info uppercase tracking-[0.42em] text-[11px] m-0">
                    Sorted by
                </p>
                <h1 className="font-medium text-[42px] tracking-wide">
                    Tracks
                </h1>
                <p className="text-[18px] text-subtext  max-w-xl">
                    There are{" "}
                    <CountUp
                        to={
                            tracksParsed.filter((t) => t.kind !== "jingle")
                                .length
                        }
                        className="text-info underline"
                        duration={1}
                        startOnView={false}
                    />{" "}
                    tracks heard by the Warrior of Light.
                </p>
                <Toolbar
                    query={query}
                    setQuery={setQuery}
                    originsOnly={originsOnly}
                    setOriginsOnly={setOriginsOnly}
                    sortStrategy={sortStrategy}
                    setSortStrategy={setSortStrategy}
                    sortOptions={Object.values(SortStrategy)}
                    defaultSort={SortStrategy.RELEASE}
                    placeholder="Search by title, composer, motif, or activity"
                    searchLabel="Search tracks"
                    noun={{ singular: "track", plural: "tracks" }}
                    numberFound={tracksCount}
                />
            </section>

            <div className="grid md:grid-cols-[54px_1fr] md:gap-8 pt-7">
                <div className="hidden md:contents">
                    {sortStrategy === SortStrategy.RELEASE ? (
                        <SectionSpine
                            entries={spineEntries}
                            ariaLabel="Releases"
                        />
                    ) : (
                        <div />
                    )}
                </div>
                <div className="min-w-0">
                    <div
                        className="text-[10px] tracking-[0.28em] uppercase pt-0 pr-[10px] pb-[12px] pl-3 md:pl-1 border-b border-text/13 font-mono text-subtext grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[86px_1.5fr_1.25fr_1.05fr_108px_26px] gap-4 items-baseline mb-6"
                        aria-hidden="true"
                    >
                        <span className="hidden md:block">No.</span>
                        <span> Title </span>
                        <span className="hidden md:block"> Composers </span>
                        <span className="hidden md:block"> Heard in </span>
                        <span className="text-right max-md:mr-6"> Motifs </span>
                        <span className="hidden md:block" />
                    </div>
                    <TracksSectionWrapper
                        sections={sections}
                        sortStrategy={sortStrategy}
                    />
                </div>
            </div>
        </PageWrapper>
    );
}

const TracksSectionWrapper = ({
    sections,
    sortStrategy
}: {
    sections: Array<ReleaseSection>;
    sortStrategy: SortStrategy;
}) => {
    switch (sortStrategy) {
        case SortStrategy.RELEASE:
            return (
                <AnimatePresence initial={true}>
                    {sections.map(({ release, tracks }) => (
                        <ByRelease
                            key={release.slug}
                            release={release}
                            tracks={tracks}
                        />
                    ))}
                </AnimatePresence>
            );
        case SortStrategy.COMPOSER:
            return (
                <p key={sortStrategy}>
                    Pardon our dust. We're not done building this yet!
                </p>
            );
        case SortStrategy.TITLE:
            return (
                <p key={sortStrategy}>
                    Pardon our dust. We're not done building this yet!
                </p>
            );
        case SortStrategy.DATE:
            return (
                <p key={sortStrategy}>
                    Pardon our dust. We're not done building this yet!
                </p>
            );
        default:
            throw new Error(
                "Provided SortStrategy went to default case in switch statemenet. Did you forget to handle the case?"
            );
    }
};

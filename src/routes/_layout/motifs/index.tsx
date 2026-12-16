import { seo } from "#/lib/seo";
import { CountUp } from "#/components/animated/CountUp";
import { MOTIF_ROW_GRID, MotifRow } from "#/components/motifs/MotifRow";
import { PageWrapper } from "#/components/page/PageWrapper";
import { Toolbar } from "#/components/page/Toolbar";
import { ByOriginRelease } from "#/components/motifs/ByOriginRelease";
import {
    bySource,
    getMotifSummaries,
    sourceRelease
} from "#/lib/data/get-motif-summaries";
import { motifsParsed } from "#/lib/load";
import type { Enumify } from "#/lib/utils";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";

export const Route = createFileRoute("/_layout/motifs/")({
    head: () =>
        seo({
            title: "Motifs",
            kind: "FFXIV leitmotifs",
            description:
                "The recurring leitmotifs of Final Fantasy XIV's soundtrack: where each one comes from and every track it reappears in.",
            path: "/motifs"
        }),
    component: RouteComponent
});

const MotifSortStrategy = {
    SOURCE: "Source",
    NAME: "Name",
    COUNT: "Count"
} as const;
type MotifSortStrategy = Enumify<typeof MotifSortStrategy>;

const collator = new Intl.Collator(undefined, { sensitivity: "base" });

function RouteComponent() {
    const [query, setQuery] = useState("");
    const [sortStrategy, setSortStrategy] = useState<MotifSortStrategy>(
        MotifSortStrategy.SOURCE
    );

    const deferredQuery = useDeferredValue(query);
    const motifs = useMemo(() => {
        const summaries = getMotifSummaries({ query: deferredQuery });
        switch (sortStrategy) {
            case MotifSortStrategy.SOURCE:
                return summaries.sort(bySource);
            case MotifSortStrategy.NAME:
                return summaries.sort((a, b) =>
                    collator.compare(a.motif.name, b.motif.name)
                );
            case MotifSortStrategy.COUNT:
                return summaries.sort(
                    (a, b) =>
                        b.appearances.length - a.appearances.length ||
                        collator.compare(a.motif.name, b.motif.name)
                );
        }
    }, [deferredQuery, sortStrategy]);
    const motifsCount = motifs.length;
    // Sorted by source, the list splits into sections by the source's release. Already in
    // release order, and groupBy keeps first-seen order, so the sections come out sorted.
    const sections = useMemo(
        () =>
            sortStrategy === MotifSortStrategy.SOURCE
                ? [...Map.groupBy(motifs, (s) => sourceRelease(s)?.slug)].map(
                      ([, group]) => ({
                          release: sourceRelease(group[0]),
                          motifs: group
                      })
                  )
                : undefined,
        [motifs, sortStrategy]
    );

    const total = motifsParsed.length;

    return (
        <PageWrapper variant="half">
            <section className="pt-8 max-w-[1080px]">
                <p className="font-light font-sans text-info uppercase tracking-[0.42em] text-[11px] m-0">
                    Sorted by
                </p>
                <h1 className="font-medium text-[42px] tracking-wide">
                    Motifs
                </h1>
                <div className="text-[18px] text-subtext max-w-xl flex flex-col gap-2">
                    <p className="m-0">
                        {total === 1 ? "There is" : "There are"}{" "}
                        <CountUp
                            to={total}
                            className="text-info underline"
                            duration={1}
                            startOnView={false}
                        />{" "}
                        {total === 1 ? "motif" : "motifs"} used and reused
                        across the soundtrack.
                    </p>
                    <p className="m-0">
                        Motifs are musical ideas and phrases that occur in a
                        song, and are reused and re-occur in other songs.
                    </p>
                    <p className="m-0">
                        In terms of XIV&apos;s story, you can consider motifs to
                        be Reflections against a Source.
                    </p>
                </div>
                <Toolbar
                    query={query}
                    setQuery={setQuery}
                    sortStrategy={sortStrategy}
                    setSortStrategy={setSortStrategy}
                    sortOptions={Object.values(MotifSortStrategy)}
                    defaultSort={MotifSortStrategy.SOURCE}
                    placeholder="Search by name, alias, or source track"
                    searchLabel="Search motifs"
                    noun={{ singular: "motif", plural: "motifs" }}
                    numberFound={motifsCount}
                />
            </section>

            <div className="pt-7">
                <div>
                    <div
                        className={
                            MOTIF_ROW_GRID +
                            " text-[10px] tracking-[0.28em] uppercase pb-[12px] border-b border-text/13 font-mono text-subtext items-baseline mb-6"
                        }
                        aria-hidden="true"
                    >
                        <span className="pl-[20px]">Motif</span>
                        <span className="hidden md:block">Source</span>
                        <span className="hidden md:block">Version</span>
                        <span className="text-right">Tracks</span>
                        <span />
                    </div>
                    {motifsCount === 0 ? (
                        <p className="italic text-[17px] text-subtext pl-3">
                            No motif answers to “{deferredQuery.trim()}”.
                        </p>
                    ) : sections ? (
                        <motion.div
                            key={sortStrategy}
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                        >
                            {sections.map(({ release, motifs }) => (
                                <ByOriginRelease
                                    key={release?.slug ?? "unheard"}
                                    release={release}
                                    motifs={motifs}
                                />
                            ))}
                        </motion.div>
                    ) : (
                        <motion.ul
                            key={sortStrategy}
                            className="divide-y divide-overlay list-none m-0 p-0"
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                        >
                            {motifs.map((s) => (
                                <MotifRow key={s.motif.slug} summary={s} />
                            ))}
                        </motion.ul>
                    )}
                </div>
            </div>
        </PageWrapper>
    );
}

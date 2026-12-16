import { seo } from "#/lib/seo";
import { ALBUM_ROW_GRID, AlbumRow } from "#/components/albums/AlbumRow";
import { CountUp } from "#/components/animated/CountUp";
import { PageWrapper } from "#/components/page/PageWrapper";
import { Toolbar } from "#/components/page/Toolbar";
import {
    albumSummaries,
    byDate,
    byName,
    byTrackCount,
    getAlbumSummaries
} from "#/lib/data/get-album-summaries";
import type { Enumify } from "#/lib/utils";
import { albumYear } from "#/lib/utils/album";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";

export const Route = createFileRoute("/_layout/albums/")({
    head: () =>
        seo({
            title: "Albums",
            kind: "FFXIV soundtracks",
            description:
                "The official Final Fantasy XIV soundtrack albums and their tracklists, linked to every track in the songbook.",
            path: "/albums"
        }),
    component: RouteComponent
});

const AlbumSortStrategy = {
    DATE: "Date",
    NAME: "Name",
    COUNT: "Count"
} as const;
type AlbumSortStrategy = Enumify<typeof AlbumSortStrategy>;

function RouteComponent() {
    const [query, setQuery] = useState("");
    const [sortStrategy, setSortStrategy] = useState<AlbumSortStrategy>(
        AlbumSortStrategy.DATE
    );

    const deferredQuery = useDeferredValue(query);
    const albums = useMemo(() => {
        const summaries = getAlbumSummaries({ query: deferredQuery });
        switch (sortStrategy) {
            case AlbumSortStrategy.DATE:
                return summaries.sort(byDate);
            case AlbumSortStrategy.NAME:
                return summaries.sort(byName);
            case AlbumSortStrategy.COUNT:
                return summaries.sort(byTrackCount);
        }
    }, [deferredQuery, sortStrategy]);

    const total = albumSummaries.length;
    const first = albumSummaries.at(0)?.album;
    const last = albumSummaries.at(-1)?.album;
    const firstYear = first && albumYear(first);
    const lastYear = last && albumYear(last);

    return (
        <PageWrapper variant="half">
            <section className="pt-8 max-w-[1080px]">
                <p className="font-light font-sans text-info uppercase tracking-[0.42em] text-[11px] m-0">
                    Sorted by
                </p>
                <h1 className="font-medium text-[42px] tracking-wide">
                    Albums
                </h1>
                <p className="text-[18px] text-subtext max-w-xl">
                    The soundtrack is split into{" "}
                    <CountUp
                        to={total}
                        className="text-info underline"
                        duration={1}
                        startOnView={false}
                    />{" "}
                    {total === 1 ? "album" : "albums"}
                    {firstYear && lastYear && firstYear !== lastYear
                        ? `, from ${firstYear} to ${lastYear}.`
                        : "."}
                </p>
                <Toolbar
                    query={query}
                    setQuery={setQuery}
                    sortStrategy={sortStrategy}
                    setSortStrategy={setSortStrategy}
                    sortOptions={Object.values(AlbumSortStrategy)}
                    defaultSort={AlbumSortStrategy.DATE}
                    placeholder="Search by title, year, or track"
                    searchLabel="Search albums"
                    noun={{ singular: "album", plural: "albums" }}
                    numberFound={albums.length}
                />
            </section>

            <div className="pt-7">
                <div>
                    <div
                        className={
                            ALBUM_ROW_GRID +
                            " text-[10px] tracking-[0.28em] uppercase pb-[12px] border-b border-text/13 font-mono text-subtext items-baseline mb-6"
                        }
                        aria-hidden="true"
                    >
                        <span className="col-span-2">Album</span>
                        <span className="hidden md:block">Released</span>
                        <span className="text-right">Tracks</span>
                        <span />
                    </div>
                    {albums.length === 0 ? (
                        <p className="italic text-[17px] text-subtext pl-3">
                            No album answers to “{deferredQuery.trim()}”.
                        </p>
                    ) : (
                        <motion.ul
                            key={sortStrategy}
                            className="divide-y divide-overlay list-none m-0 p-0"
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                        >
                            {albums.map((s) => (
                                <AlbumRow key={s.album.slug} summary={s} />
                            ))}
                        </motion.ul>
                    )}
                </div>
            </div>
        </PageWrapper>
    );
}

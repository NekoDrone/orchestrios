import {
    SongbookCataloguedUntil,
    SongbookCounters,
    SongbookFacts
} from "#/components/landing/SongbookStats";
import { SpoilerNotice } from "#/components/landing/SpoilerNotice";
import { ArcEmblem } from "#/components/misc/ArcEmblem";
import { ArcRule } from "#/components/misc/ArcRule";
import { TextLink } from "#/components/misc/TextLink";
import { PageWrapper } from "#/components/page/PageWrapper";
import { SongbookSearch } from "#/components/search/SongbookSearch";
import { getSongbookStats } from "#/lib/data/get-songbook-stats";
import { SITE_NAME, seo } from "#/lib/seo";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_layout/")({
    loader: () => getSongbookStats(),
    head: ({ loaderData: stats }) =>
        seo({
            title: SITE_NAME,
            kind: "Eorzea's Newest Songbook",
            description: stats
                ? `A songbook of Final Fantasy XIV's music: ${stats.counts.tracks} tracks and ${stats.counts.motifs} leitmotifs, traced across every release, album and place they play in game.`
                : "A songbook of Final Fantasy XIV's music: every track and leitmotif, traced across every release, album and place they play in game.",
            path: "/"
        }),
    component: Home
});

function Home() {
    const stats = Route.useLoaderData();

    return (
        <PageWrapper variant="full">
            <section className="pt-14 text-center">
                <ArcEmblem />

                <h1 className="mt-8 bg-linear-to-b from-text from-45% to-info bg-clip-text font-serif text-[clamp(32px,8.5vw,92px)] font-light uppercase leading-[1.05] tracking-widest indent-[0.1em] sm:tracking-[0.16em] sm:indent-[0.16em] text-transparent">
                    Orchestrios
                </h1>

                <ArcRule width={420} className="mx-auto mt-6" />

                <p className="mt-6 font-sans text-[11px] font-light uppercase tracking-[0.42em] indent-[0.42em] text-info">
                    Eorzea's Newest Songbook
                </p>

                <p className="mx-auto mt-7 max-w-[560px] text-[19px] leading-relaxed text-text/90">
                    A reimagining of the{" "}
                    <TextLink href="https://eorzeasongbook.com/">
                        Eorzea Songbook
                    </TextLink>
                    . Find the sources and placements of all the little tunes
                    that get stuck in your head when you're running around the
                    critically acclaimed MMORPG Final Fantasy XIV.
                </p>
            </section>

            <section
                aria-label="Search the songbook"
                className="mx-auto mt-12 max-w-[480px]"
            >
                <SongbookSearch variant="inline" />
            </section>

            <div className="mt-10">
                <SpoilerNotice />
            </div>

            <section aria-label="The songbook in numbers" className="mt-20">
                <SongbookCounters stats={stats} />
            </section>

            <div className="mt-16">
                <SongbookCataloguedUntil stats={stats} />
            </div>

            <div className="mt-16 pb-28">
                <SongbookFacts stats={stats} />
            </div>
        </PageWrapper>
    );
}

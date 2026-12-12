import { AlbumTracklist } from "#/components/albums/AlbumTracklist";
import { CountUp } from "#/components/animated/CountUp";
import { ArcRule } from "#/components/misc/ArcRule";
import { Diamond } from "#/components/misc/Diamond";
import { TextLink } from "#/components/misc/TextLink";
import { HeroStat, HeroStatUnit } from "#/components/page/HeroStat";
import { PageWrapper } from "#/components/page/PageWrapper";
import {
    albumReleases,
    getAlbumSummaryBySlug
} from "#/lib/data/get-album-summaries";
import { useAtmosphereColor } from "#/lib/hooks/useAtmosphere";
import {
    albumCover,
    albumReleaseDate,
    albumTitleParts
} from "#/lib/utils/album";
import { notFoundSeo, plural, seo } from "#/lib/seo";
import {
    DEFAULT_ATMOSPHERE_COLOR,
    RELEASE_ATMOSPHERE_COLOR
} from "#/lib/utils/color";
import { releasePatchLabel } from "#/lib/utils/release";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Fragment } from "react";

export const Route = createFileRoute("/_layout/albums/$albumSlug")({
    loader: ({ params }) => {
        const summary = getAlbumSummaryBySlug(params.albumSlug);
        if (!summary.ok) throw notFound();
        return summary.value;
    },
    notFoundComponent: AlbumNotFound,
    head: ({ loaderData, params }) => {
        if (!loaderData)
            return notFoundSeo("Album", `/albums/${params.albumSlug}`);
        const { album, tracks } = loaderData;
        const cover = albumCover(album);
        return seo({
            title: albumTitleParts(album).name,
            kind: "FFXIV soundtrack",
            description: `${album.title} (${albumReleaseDate(album)}). All ${plural(tracks.length, "track")}, with composers, motifs and where each plays in game.`,
            path: `/albums/${album.slug}`,
            image: cover
                ? { src: cover, alt: `Cover art for ${album.title}` }
                : undefined,
            type: "music.album"
        });
    },
    component: RouteComponent
});

const dayMonth = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC"
});

function RouteComponent() {
    const summary = Route.useLoaderData();
    const { album, tracks } = summary;
    const releases = albumReleases(summary);
    const main = releases.reduce<(typeof releases)[number] | undefined>(
        (best, r) => (!best || r.count > best.count ? r : best),
        undefined
    );
    useAtmosphereColor(
        (main && RELEASE_ATMOSPHERE_COLOR[main.release.slug]) ??
            DEFAULT_ATMOSPHERE_COLOR
    );

    const { name, subtitle } = albumTitleParts(album);
    const cover = albumCover(album);
    const links = album.links ?? [];

    return (
        <PageWrapper variant="half">
            <section className="pt-16">
                <div className={EYEBROW}>
                    <Link
                        to="/albums"
                        className="text-accent hover:text-accent-alt focus-visible:text-accent-alt transition-colors"
                    >
                        Album
                    </Link>
                    {releases.length > 0 && (
                        <>
                            <Diamond filled size={5} />
                            <span className="text-subtext-0 tracking-[0.24em]">
                                From{" "}
                                {releases
                                    .map((r) => releasePatchLabel(r.release))
                                    .join(" · ")}
                            </span>
                        </>
                    )}
                </div>
                <h1 className="mt-5 mb-0 font-serif font-normal text-[64px] leading-[1.02] tracking-wide text-balance">
                    {name}
                </h1>
                {subtitle && (
                    <p className="mt-3 mb-0 font-serif italic text-[20px] text-subtext-1 max-w-[60ch]">
                        {subtitle}
                    </p>
                )}

                <div className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-[minmax(0,1fr)_240px]">
                    <div className="max-w-[480px]">
                        {cover ? (
                            <img
                                src={cover}
                                alt={`${album.title} cover art`}
                                width={405}
                                height={350}
                                className="block w-full h-auto border border-text/13"
                            />
                        ) : (
                            <div className="aspect-square w-full border border-dashed border-overlay-0 bg-surface0/30 flex flex-col items-center justify-center gap-4 p-8 text-center">
                                <Diamond filled={false} size={10} />
                                <p className="m-0 italic text-[15px] text-subtext-0">
                                    No cover art yet.
                                </p>
                            </div>
                        )}
                    </div>
                    <div className="flex flex-col gap-10">
                        <dl className="m-0 border-l border-text/13 pl-6 flex flex-col gap-6">
                            <HeroStat label="Released">
                                <span>{dayMonth.format(album.releasedAt)}</span>
                                <HeroStatUnit>
                                    {album.releasedAt.getUTCFullYear()}
                                </HeroStatUnit>
                            </HeroStat>
                            <HeroStat label="Music">
                                <CountUp
                                    to={tracks.length}
                                    duration={1}
                                    startOnView={false}
                                    locale="en"
                                />
                                <HeroStatUnit>catalogued</HeroStatUnit>
                            </HeroStat>
                        </dl>
                        {links.length > 0 && (
                            <p className="m-0 pl-6 font-mono text-[11px] tracking-widest flex flex-wrap gap-2">
                                <span className="text-subtext-1">Listen —</span>
                                {links.map((l, i) => (
                                    <Fragment key={l.url}>
                                        <a
                                            href={l.url}
                                            className="hover:text-accent transition-colors flex"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {l.source}{" "}
                                            <span>
                                                <ArrowUpRightIcon size={8} />
                                            </span>
                                        </a>
                                        {i < links.length - 1 && (
                                            <span className="text-subtext-0">
                                                ·
                                            </span>
                                        )}
                                    </Fragment>
                                ))}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            <ArcRule className="mt-16" />

            <AlbumTracklist />
        </PageWrapper>
    );
}

const EYEBROW =
    "self-start inline-flex flex-wrap gap-x-4 gap-y-1 items-center font-sans font-light text-[11px] uppercase tracking-[0.42em]";

function AlbumNotFound() {
    return (
        <PageWrapper variant="half">
            <section className="pt-16">
                <p className="font-light font-sans text-accent uppercase tracking-[0.42em] text-[11px] m-0">
                    Album
                </p>
                <h1 className="mt-5 font-serif font-normal text-[42px] tracking-wide">
                    Not yet pressed
                </h1>
                <p className="text-[18px] text-subtext-1 max-w-xl">
                    No album in the songbook goes by that name. Try the{" "}
                    <TextLink to="/albums">full list of albums</TextLink>{" "}
                    instead.
                </p>
            </section>
        </PageWrapper>
    );
}

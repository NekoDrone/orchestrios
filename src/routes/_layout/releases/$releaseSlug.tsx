import { CountUp } from "#/components/animated/CountUp";
import { ArcRule } from "#/components/misc/ArcRule";
import { TextLink } from "#/components/misc/TextLink";
import { HeroStat, HeroStatUnit } from "#/components/page/HeroStat";
import { PageWrapper } from "#/components/page/PageWrapper";
import { ReleaseActivities } from "#/components/releases/ReleaseActivities";
import { ReleaseMotifs } from "#/components/releases/ReleaseMotifs";
import { ReleaseTracks } from "#/components/releases/ReleaseTracks";
import { getReleaseSummaryBySlug } from "#/lib/data/get-release-summaries";
import { useAtmosphereColor } from "#/lib/hooks/useAtmosphere";
import {
    DEFAULT_ATMOSPHERE_COLOR,
    RELEASE_ATMOSPHERE_COLOR,
    RELEASE_COLOR
} from "#/lib/utils/color";
import { releaseOwnLogo, releasePatchLabel } from "#/lib/utils/release";
import { notFoundSeo, plural, seo } from "#/lib/seo";
import { createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";

export const Route = createFileRoute("/_layout/releases/$releaseSlug")({
    loader: ({ params }) => {
        const summary = getReleaseSummaryBySlug(params.releaseSlug);
        if (!summary.ok) throw notFound();
        return summary.value;
    },
    notFoundComponent: ReleaseNotFound,
    head: ({ loaderData, params }) => {
        if (!loaderData)
            return notFoundSeo("Release", `/releases/${params.releaseSlug}`);
        const { release, tracks, sources, activities } = loaderData;
        const logo = releaseOwnLogo(release);
        return seo({
            title: release.name,
            kind: `FFXIV ${releasePatchLabel(release)} music`,
            description: `The music of Final Fantasy XIV: ${release.name}. ${plural(tracks.length, "track")}, ${plural(sources.length, "new leitmotif")} and ${plural(activities.length, "activity", "activities")}, with composers and where each track plays.`,
            path: `/releases/${release.slug}`,
            image: logo
                ? { src: logo, alt: `${release.name} logo` }
                : undefined,
            themeColor: RELEASE_COLOR[release.slug]
        });
    },
    component: RouteComponent
});

function RouteComponent() {
    const { release, tracks, sources, activities } = Route.useLoaderData();
    useAtmosphereColor(
        RELEASE_ATMOSPHERE_COLOR[release.slug] ?? DEFAULT_ATMOSPHERE_COLOR
    );

    const logo = releaseOwnLogo(release);

    return (
        <PageWrapper variant="half">
            <section className="pt-16 flex flex-col items-center text-center">
                {logo ? (
                    <>
                        <h1 className="sr-only">{release.name}</h1>
                        <img
                            src={logo}
                            alt={`${release.name} logo`}
                            className="mt-10 block h-[clamp(160px,30vw,300px)] w-auto max-w-full object-contain"
                        />
                    </>
                ) : (
                    <h1 className="mt-12 mb-2 font-serif font-normal uppercase text-[clamp(44px,8vw,88px)] leading-[1.02] tracking-[0.12em] text-balance">
                        {release.name}
                    </h1>
                )}

                <dl className="mt-12 m-0 grid grid-cols-2 md:grid-cols-4 gap-y-8 w-full max-w-[860px] text-left">
                    <Stat label="Released">
                        <span>{release.year}</span>
                    </Stat>
                    <Stat label="Music">
                        <CountUp
                            to={tracks.length}
                            duration={1}
                            startOnView={false}
                            locale="en"
                        />
                        <HeroStatUnit>
                            {tracks.length === 1 ? "track" : "tracks"}
                        </HeroStatUnit>
                    </Stat>
                    <Stat label="Motifs">
                        <CountUp
                            to={sources.length}
                            duration={1}
                            startOnView={false}
                            locale="en"
                        />
                        <HeroStatUnit>
                            {sources.length === 1 ? "origin" : "origins"}
                        </HeroStatUnit>
                    </Stat>
                    <Stat label="Activities">
                        <CountUp
                            to={activities.length}
                            duration={1}
                            startOnView={false}
                            locale="en"
                        />
                        <HeroStatUnit>introduced</HeroStatUnit>
                    </Stat>
                </dl>
            </section>

            <ArcRule className="mt-16" />

            <ReleaseTracks />
            <ReleaseMotifs />
            <ReleaseActivities />
        </PageWrapper>
    );
}

const Stat = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="flex justify-center border-text/13 even:border-l md:border-l md:first:border-l-0">
        <HeroStat label={label}>{children}</HeroStat>
    </div>
);

function ReleaseNotFound() {
    return (
        <PageWrapper variant="half">
            <section className="pt-16">
                <p className="font-light font-sans text-accent uppercase tracking-[0.42em] text-[11px] m-0">
                    Release
                </p>
                <h1 className="mt-5 font-serif font-normal text-[42px] tracking-wide">
                    Not yet released
                </h1>
                <p className="text-[18px] text-subtext-1 max-w-xl">
                    No release in the songbook goes by that name. Try the{" "}
                    <TextLink to="/releases">full list of releases</TextLink>{" "}
                    instead.
                </p>
            </section>
        </PageWrapper>
    );
}

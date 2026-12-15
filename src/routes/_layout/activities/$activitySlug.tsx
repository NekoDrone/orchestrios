import { ActivityChildren } from "#/components/activities/ActivityChildren";
import { ActivityTracks } from "#/components/activities/ActivityTracks";
import { CountUp } from "#/components/animated/CountUp";
import { ArcRule } from "#/components/misc/ArcRule";
import { Diamond } from "#/components/misc/Diamond";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { TextLink } from "#/components/misc/TextLink";
import { HeroStat, HeroStatUnit } from "#/components/page/HeroStat";
import { PageWrapper } from "#/components/page/PageWrapper";
import { getActivitySummaryBySlug } from "#/lib/data/get-activity-sections";
import { useAtmosphereColor } from "#/lib/hooks/useAtmosphere";
import { ACTIVITY_TYPE_LABEL } from "#/lib/search/songbook";
import {
    DEFAULT_ATMOSPHERE_COLOR,
    RELEASE_ATMOSPHERE_COLOR,
    RELEASE_COLOR
} from "#/lib/utils/color";
import { notFoundSeo, plural, seo } from "#/lib/seo";
import { releaseLogo, releasePatchLabel } from "#/lib/utils/release";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/_layout/activities/$activitySlug")({
    loader: ({ params }) => {
        const summary = getActivitySummaryBySlug(params.activitySlug);
        if (!summary.ok) throw notFound();
        return summary.value;
    },
    notFoundComponent: ActivityNotFound,
    head: ({ loaderData, params }) => {
        if (!loaderData)
            return notFoundSeo(
                "Activity",
                `/activities/${params.activitySlug}`
            );
        const { activity, allTracks } = loaderData;
        // Labels keep their capitals ("PvP", "Gold Saucer"); "Other" reads as no type at all.
        const type =
            activity.type === "other"
                ? undefined
                : ACTIVITY_TYPE_LABEL[activity.type];
        return seo({
            title: activity.name,
            kind: type ? `FFXIV ${type} music` : "FFXIV music",
            description: [
                `The music of ${activity.name}, a Final Fantasy XIV ${type ?? "activity"} from ${activity.release.name}: ${plural(allTracks.length, "track")} heard there.`,
                activity.description
            ]
                .filter(Boolean)
                .join(" "),
            path: `/activities/${params.activitySlug}`,
            themeColor: RELEASE_COLOR[activity.release.slug]
        });
    },
    component: RouteComponent
});

function RouteComponent() {
    const { activity, parent, allTracks } = Route.useLoaderData();
    const { release } = activity;
    useAtmosphereColor(
        RELEASE_ATMOSPHERE_COLOR[release.slug] ?? DEFAULT_ATMOSPHERE_COLOR
    );

    const logo = releaseLogo(release);
    // A blank line in the YAML starts a new paragraph.
    const notesParagraphs = (activity.notes ?? "")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter((p) => p !== "");

    return (
        <PageWrapper variant="half">
            <section className="pt-16">
                <div className={EYEBROW}>
                    <Link
                        to="/activities"
                        className="text-info hover:text-text focus-visible:text-text transition-colors"
                    >
                        Activity
                    </Link>
                    <Diamond filled size={5} />
                    <span className="text-subtext tracking-[0.24em]">
                        {ACTIVITY_TYPE_LABEL[activity.type]} ·{" "}
                        {releasePatchLabel(release)}
                    </span>
                    {parent && (
                        <>
                            <Diamond filled size={5} />
                            <Link
                                to="/activities/$activitySlug"
                                params={{ activitySlug: parent.slug }}
                                className="text-subtext tracking-[0.24em] hover:text-info focus-visible:text-info transition-colors"
                            >
                                Part of {parent.name}
                            </Link>
                        </>
                    )}
                </div>
                <h1 className="mt-5 mb-0 font-serif font-normal text-[64px] leading-[1.02] tracking-wide text-balance">
                    {activity.name}
                </h1>
                {activity.flavorText && (
                    <p className="mt-3 mb-0 font-serif italic text-[20px] text-subtext max-w-[60ch]">
                        {activity.flavorText}
                    </p>
                )}

                <div className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-[minmax(0,1fr)_240px]">
                    <div className="flex flex-col gap-4 max-w-[60ch]">
                        {activity.description && (
                            <p className="m-0 text-[20px] leading-relaxed text-subtext">
                                {activity.description}
                            </p>
                        )}
                        {notesParagraphs.map((paragraph, i) => (
                            <p
                                key={i}
                                className="m-0 text-[17px] leading-relaxed text-subtext/85"
                            >
                                {paragraph}
                            </p>
                        ))}
                        {!activity.description &&
                            notesParagraphs.length === 0 && (
                                <SubmitChangeCallout
                                    prompt="Know it well?"
                                    className="m-0 italic text-[17px] text-subtext"
                                >
                                    Nothing has been written about{" "}
                                    {activity.name} yet.
                                </SubmitChangeCallout>
                            )}
                    </div>
                    <div className="h-full flex flex-col gap-10">
                        <dl className="m-0 border-l border-text/13 pl-6 flex flex-col gap-6">
                            <HeroStat label="Music">
                                {/* Includes what's nested in it, same as its row. */}
                                <CountUp
                                    to={allTracks.length}
                                    duration={1}
                                    startOnView={false}
                                    locale="en"
                                />
                                <HeroStatUnit>
                                    {allTracks.length === 1
                                        ? "track"
                                        : "tracks"}
                                </HeroStatUnit>
                            </HeroStat>
                            <HeroStat label="Introduced">
                                <span>{releasePatchLabel(release)}</span>
                                <HeroStatUnit>{release.name}</HeroStatUnit>
                            </HeroStat>
                        </dl>
                        {logo && (
                            <div className="flex-1 flex items-center justify-center">
                                <img
                                    src={logo.src}
                                    alt={`${logo.name} logo`}
                                    width={740}
                                    height={490}
                                    className="block w-full h-auto opacity-90"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <ArcRule className="mt-16" />

            <ActivityTracks />
            <ActivityChildren />
        </PageWrapper>
    );
}

const EYEBROW =
    "self-start inline-flex flex-wrap gap-x-4 gap-y-1 items-center font-sans font-light text-[11px] uppercase tracking-[0.42em]";

function ActivityNotFound() {
    return (
        <PageWrapper variant="half">
            <section className="pt-16">
                <p className="font-light font-sans text-info uppercase tracking-[0.42em] text-[11px] m-0">
                    Activity
                </p>
                <h1 className="mt-5 font-serif font-normal text-[42px] tracking-wide">
                    Nothing plays here
                </h1>
                <p className="text-[18px] text-subtext max-w-xl">
                    No activity in the songbook goes by that name. Try the{" "}
                    <TextLink to="/activities">
                        full list of activities
                    </TextLink>{" "}
                    instead.
                </p>
            </section>
        </PageWrapper>
    );
}

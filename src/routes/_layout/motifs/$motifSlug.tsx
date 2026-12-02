import { CountUp } from "#/components/animated/CountUp";
import { ArcRule } from "#/components/misc/ArcRule";
import { Diamond } from "#/components/misc/Diamond";
import { TextLink } from "#/components/misc/TextLink";
import { MotifAppearances } from "#/components/motifs/MotifAppearances";
import { MotifRelated } from "#/components/motifs/MotifRelated";
import { MotifSource } from "#/components/motifs/MotifSource";
import { PageWrapper } from "#/components/page/PageWrapper";
import { getMotifSummaryBySlug } from "#/lib/data/get-motif-summaries";
import { useAtmosphereColor } from "#/lib/hooks/useAtmosphere";
import { trackCode } from "#/lib/search/songbook";
import {
    DEFAULT_ATMOSPHERE_COLOR,
    RELEASE_ATMOSPHERE_COLOR
} from "#/lib/utils/color";
import { releaseLogo } from "#/lib/utils/release";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";

export const Route = createFileRoute("/_layout/motifs/$motifSlug")({
    loader: ({ params }) => {
        const summary = getMotifSummaryBySlug(params.motifSlug);
        if (!summary.ok) throw notFound();
        return summary.value;
    },
    notFoundComponent: MotifNotFound,
    head: ({ loaderData }) => ({
        meta: [
            {
                title: loaderData
                    ? `Orchestrios - ${loaderData.motif.name}`
                    : "Orchestrios - Motif not found"
            }
        ]
    }),
    component: RouteComponent
});

function RouteComponent() {
    const { motif, appearances, origin } = Route.useLoaderData();
    const atmosphereColor =
        (origin && RELEASE_ATMOSPHERE_COLOR[origin.track.release.slug]) ??
        DEFAULT_ATMOSPHERE_COLOR;
    useAtmosphereColor(atmosphereColor);

    const logo = origin && releaseLogo(origin.track.release);
    // A blank line in the YAML starts a new paragraph.
    const notesParagraphs = (motif.notes ?? "")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter((p) => p !== "");

    return (
        <PageWrapper variant="half">
            <section className="pt-16">
                {origin ? (
                    <Link
                        to="/tracks/$trackSlug"
                        params={{ trackSlug: origin.track.slug }}
                        aria-label={`Motif, source ${trackCode(origin.track.release, origin.track.order)}: ${origin.track.title}`}
                        className={`group ${EYEBROW}`}
                    >
                        <span className="text-accent">Motif</span>
                        <Diamond filled size={5} />
                        <span className="text-subtext-0 tracking-[0.24em] transition-colors group-hover:text-accent-alt group-focus-visible:text-accent-alt">
                            Source ·{" "}
                            {trackCode(
                                origin.track.release,
                                origin.track.order
                            )}
                        </span>
                    </Link>
                ) : (
                    <div className={EYEBROW}>
                        <span className="text-accent">Motif</span>
                        <Diamond filled size={5} />
                        <span className="text-subtext-0 tracking-[0.24em]">
                            Source unknown
                        </span>
                    </div>
                )}
                <h1 className="mt-5 mb-0 font-serif font-normal text-[64px] leading-[1.02] tracking-wide text-balance">
                    {motif.name}
                </h1>
                {motif.aka.length > 0 && (
                    <p className="mt-3 mb-0 font-serif italic text-[20px] text-subtext-0">
                        also known as{" "}
                        <span className="text-subtext-1">
                            {motif.aka.join(", ")}
                        </span>
                    </p>
                )}

                <div className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-[minmax(0,1fr)_240px]">
                    <div className="flex flex-col gap-4 max-w-[60ch]">
                        <p className="m-0 text-[20px] leading-relaxed text-subtext-1">
                            {motif.description}
                        </p>
                        {notesParagraphs.map((paragraph, i) => (
                            <p
                                key={i}
                                className="m-0 text-[17px] leading-relaxed text-subtext-1/85"
                            >
                                {paragraph}
                            </p>
                        ))}
                    </div>
                    <div className="h-full flex flex-col gap-10">
                        <dl className="m-0 border-l border-text/13 pl-6">
                            <Stat label="Heard in">
                                <CountUp
                                    to={appearances.length}
                                    duration={1}
                                    startOnView={false}
                                    locale="en"
                                />
                                <Unit>
                                    {appearances.length === 1
                                        ? "track"
                                        : "tracks"}
                                </Unit>
                            </Stat>
                        </dl>
                        {/* The logo takes whatever height the notes leave, centred in it. */}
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

            <MotifSource />
            <MotifAppearances />
            <MotifRelated />
        </PageWrapper>
    );
}

/** The small line above the title: "Motif ◆ Source · ARR-015". */
const EYEBROW =
    "self-start inline-flex flex-wrap gap-x-4 gap-y-1 items-center font-sans font-light text-[11px] uppercase tracking-[0.42em]";

const Stat = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="flex flex-col gap-1">
        <dt className="font-mono text-[10px] uppercase tracking-[0.28em] text-subtext-0">
            {label}
        </dt>
        <dd className="m-0 font-serif text-[30px] leading-none flex items-baseline gap-2">
            {children}
        </dd>
    </div>
);

const Unit = ({ children }: { children: ReactNode }) => (
    <span className="font-serif italic text-[17px] text-subtext-1">
        {children}
    </span>
);

function MotifNotFound() {
    return (
        <PageWrapper variant="half">
            <section className="pt-16">
                <p className="font-light font-sans text-accent uppercase tracking-[0.42em] text-[11px] m-0">
                    Motif
                </p>
                <h1 className="mt-5 font-serif font-normal text-[42px] tracking-wide">
                    Nothing heard here
                </h1>
                <p className="text-[18px] text-subtext-1 max-w-xl">
                    No motif in the songbook goes by that name. Try the{" "}
                    <TextLink to="/motifs">full list of motifs</TextLink>{" "}
                    instead.
                </p>
            </section>
        </PageWrapper>
    );
}

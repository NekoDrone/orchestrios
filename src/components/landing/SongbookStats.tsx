import { CountUp } from "#/components/animated/CountUp";
import { TextLink } from "#/components/misc/TextLink";
import type { SongbookStats } from "#/lib/data/get-songbook-stats";
import { durationToNum } from "#/lib/utils";
import { releasePatchLabel } from "#/lib/utils/release";
import type { ReactNode } from "react";

/*
 * The landing page's counters and fun facts. Both are built from
 * `getSongbookStats`, and anything with nothing to say yet (a zero count, a
 * superlative with no contest) is left out rather than shown empty.
 */

/** Pinned so the server and the browser format numbers identically. */
const LOCALE = "en-US";

export const SongbookCounters = ({ stats }: { stats: SongbookStats }) => {
    const { counts } = stats;

    const counters = [
        { label: "Tracks", value: counts.tracks },
        { label: "Motifs", value: counts.motifs },
        { label: "Activities", value: counts.activities },
        { label: "Hours of music", value: Math.floor(counts.seconds / 3600) },
        { label: "Composers", value: counts.composers },
        { label: "Releases", value: counts.releases }
    ].filter(({ value }) => value > 0);

    return (
        <dl className="mx-auto grid max-w-[880px] grid-cols-2 gap-y-10 sm:flex sm:flex-wrap sm:justify-center sm:divide-x sm:divide-overlay">
            {counters.map(({ label, value }, i) => (
                <div
                    key={label}
                    className="flex flex-col-reverse items-center sm:px-10"
                >
                    <dt className="mt-3 font-sans text-[10.5px] font-light uppercase tracking-[0.32em] indent-[0.32em] text-subtext">
                        {label}
                    </dt>
                    <dd className="font-serif text-[clamp(38px,5vw,52px)] font-light leading-none text-text lining-nums tabular-nums">
                        <CountUp
                            to={value}
                            locale={LOCALE}
                            duration={1.8}
                            delay={i * 0.12}
                        />
                    </dd>
                </div>
            ))}
        </dl>
    );
};

/** "Catalogued until 8.0 Evercold": how far into the game the songbook reaches. */
export const SongbookCataloguedUntil = ({
    stats
}: {
    stats: SongbookStats;
}) => {
    const { latestRelease } = stats;
    if (!latestRelease) return null;

    return (
        <p className="text-center font-sans text-[12.5px] font-light uppercase tracking-[0.32em] indent-[0.32em] text-subtext">
            Catalogued until{" "}
            <span className="text-info underline decoration-info/50 underline-offset-4">
                {releasePatchLabel(latestRelease)} {latestRelease.name}
            </span>
        </p>
    );
};

type Fact = { label: string; value: string; text: ReactNode };

const number = (n: number) => n.toLocaleString(LOCALE);

const buildFacts = (stats: SongbookStats): Array<Fact> => {
    const { counts, topMotif, longest, shortest } = stats;
    const { topComposer, busiestRelease } = stats;
    const facts: Array<Fact | false | undefined> = [
        longest && {
            label: "Longest piece",
            value: longest.duration,
            text: (
                <>
                    The longest piece in the songbook is{" "}
                    <TextLink
                        to="/tracks/$trackSlug"
                        params={{ trackSlug: longest.slug }}
                    >
                        {longest.title}
                    </TextLink>
                    .
                </>
            )
        },
        shortest && {
            label: "Shortest piece",
            value: shortest.duration,
            text: (
                <>
                    <TextLink
                        to="/tracks/$trackSlug"
                        params={{ trackSlug: shortest.slug }}
                    >
                        {shortest.title}
                    </TextLink>{" "}
                    {durationToNum(shortest.duration) < 60
                        ? `is over in ${durationToNum(shortest.duration)} seconds.`
                        : "is the shortest piece in the songbook."}
                </>
            )
        },
        topComposer && {
            label: "Eorzea's favourite composer",
            value: `${Math.round((topComposer.count / counts.tracks) * 100)}%`,
            text: `of the songbook is by ${topComposer.name}, who composed ${number(topComposer.count)} of its ${number(counts.tracks)} tracks.`
        },
        busiestRelease && {
            label: "Busiest release",
            value: number(busiestRelease.count),
            text: `tracks come from ${busiestRelease.name} alone.`
        },
        // Waits for a motif heard in at least two tracks.
        topMotif &&
            topMotif.count > 1 && {
                label: "Keep it coming",
                value: number(topMotif.count),
                text: (
                    <>
                        different tracks use{" "}
                        <TextLink
                            to="/motifs/$motifSlug"
                            params={{ motifSlug: topMotif.slug }}
                        >
                            {topMotif.name}
                        </TextLink>{" "}
                        as a motif.
                    </>
                )
            },
        stats.sharedCompositions > 0 && {
            label: "Shared credit",
            value: number(stats.sharedCompositions),
            text: "tracks involve more than one composer."
        }
    ];

    return facts.filter((f): f is Fact => Boolean(f));
};

export const SongbookFacts = ({ stats }: { stats: SongbookStats }) => {
    const facts = buildFacts(stats);
    if (facts.length === 0) return null;

    return (
        <section
            aria-label="Facts about the songbook"
            className="mx-auto max-w-[1000px]"
        >
            <ul className="grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
                {facts.map(({ label, value, text }) => (
                    <li
                        key={label}
                        className="relative rounded-[2px] border border-overlay/70 bg-surface/50 px-6 pb-6 pt-5 backdrop-blur-[2px]"
                    >
                        <span
                            aria-hidden
                            className="absolute inset-x-6 -top-px h-px bg-linear-to-r from-transparent via-info/50 to-transparent"
                        />
                        <p className="font-sans text-[10.5px] font-light uppercase tracking-[0.3em] text-subtext">
                            {label}
                        </p>
                        <p className="mt-3 font-serif text-[40px] font-light leading-none text-text lining-nums">
                            {value}
                        </p>
                        <p className="mt-3 font-serif text-[18px] leading-snug text-text/80">
                            {text}
                        </p>
                    </li>
                ))}
            </ul>
        </section>
    );
};

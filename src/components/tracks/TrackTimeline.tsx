import { SectionHead } from "#/components/misc/SectionHead";
import { Tooltip } from "#/components/misc/Tooltip";
import { durationToNum, numToDuration } from "#/lib/utils";
import { Route } from "#/routes/_layout/tracks/$trackSlug";
import { Link } from "@tanstack/react-router";

const fmt = numToDuration;

const MOBILE_MAX_LABELS = 4;

const minuteLabelClass = (
    t: number,
    i: number,
    minutes: Array<number>,
    duration: number
) => {
    if (i === 0 || i === minutes.length - 1) return "";
    const toEnd = duration - t;
    if (toEnd < duration * 0.06) return "hidden";
    const step = Math.ceil(duration / 60 / MOBILE_MAX_LABELS);
    return (t / 60) % step !== 0 || toEnd < duration * 0.2
        ? "hidden md:inline"
        : "";
};

export const TrackTimeline = () => {
    const track = Route.useLoaderData();
    const { motifs, duration: durationStr } = track;
    const duration = durationToNum(durationStr);
    const minutes: Array<number> = [];
    for (let t = 0; t < duration; t += 60) minutes.push(t);
    minutes.push(duration);

    // The track itself always leads the score: a bare line with no diamond
    // marks, followed by one row per motif (if any).
    const rows = [
        {
            motif: {
                name: track.title,
                aka: [],
                description:
                    motifs.length === 0
                        ? "This track does not feature any motifs, if you were hoping to find any"
                        : "Track timeline; see motif timestamps below",
                related: []
            },
            origin: false,
            at: [],
            motifSlug: ""
        },
        ...motifs
    ];

    return (
        <section className="max-md:overflow-x-clip px-0 pt-[56px] pb-[8px] flex flex-col gap-2 items-center justify-center">
            <SectionHead label="Timeline" num={1} />
            <div className="w-full md:w-[90%] mx-auto [--label-w:7rem] [--gap:1rem] md:[--label-w:9rem] md:[--gap:1.5rem]">
                <div className="relative">
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 right-0"
                        style={{ left: "calc(var(--label-w) + var(--gap))" }}
                    >
                        {minutes.map((t) => (
                            <span
                                key={t}
                                className="absolute inset-y-0 w-px bg-overlay"
                                style={{ left: `${(t / duration) * 100}%` }}
                            />
                        ))}
                    </div>

                    <div className="grid grid-cols-[var(--label-w)_1fr] gap-x-(--gap) w-full">
                        {rows.map((m) => (
                            <div
                                key={m.motifSlug}
                                className={
                                    "grid grid-cols-subgrid col-span-2 gap-6 min-h-12 items-center" +
                                    (m.origin ? " relative isolate z-10" : "")
                                }
                            >
                                {m.origin && (
                                    <div
                                        aria-hidden
                                        className="pointer-events-none absolute -inset-2 -z-10 col-span-2 bg-radial-[ellipse_80%_40%_at_50%_50%] from-info/5.5 to-transparent to-85%"
                                    />
                                )}
                                <Tooltip
                                    tooltip={
                                        <span className="whitespace-nowrap font-mono text-xs text-subtext">
                                            {m.motif.description}
                                        </span>
                                    }
                                    showCaret={false}
                                    className="flex items-center min-w-0"
                                    tooltipClassName="translate-y-1/2 bg-surface-alt py-1 px-1 border-overlay border-2 mb-4 -translate-x-1/4"
                                >
                                    {/* The track row has no motif page to link to. */}
                                    {m.motifSlug === "" ? (
                                        <span className="font-sans uppercase tracking-[0.2em] text-text text-xs leading-snug wrap-break-word">
                                            {m.motif.name}
                                        </span>
                                    ) : (
                                        <Link
                                            className="pl-3 font-sans uppercase tracking-[0.2em] text-subtext text-[10px] leading-snug wrap-break-word hover:text-info transition-colors"
                                            to="/motifs/$motifSlug"
                                            params={{ motifSlug: m.motifSlug }}
                                        >
                                            {m.motif.name}
                                        </Link>
                                    )}
                                </Tooltip>
                                <div className="relative flex items-center border-l border-overlay h-full">
                                    <span className="h-px w-full bg-overlay" />
                                    {m.at.map((t) => (
                                        <TrackNodeDiamond
                                            key={`${t.start}-${t.end ?? ""}`}
                                            timestamp={t}
                                            duration={duration}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative h-6 ml-[calc(var(--label-w)+var(--gap))]">
                    {minutes.map((t, i) => (
                        <span
                            key={t}
                            className={
                                "absolute top-2 font-mono text-[10px] tabular-nums text-subtext " +
                                minuteLabelClass(t, i, minutes, duration)
                            }
                            style={{
                                left: `${(t / duration) * 100}%`,
                                transform:
                                    i === 0
                                        ? "none"
                                        : i === minutes.length - 1
                                          ? "translateX(-100%)"
                                          : "translateX(-50%)"
                            }}
                        >
                            {fmt(t)}
                        </span>
                    ))}
                </div>

                <div className="pt-4 text-end text-xs text-subtext tracking-wider">
                    hover over the nodes for timestamps
                </div>
            </div>
        </section>
    );
};

const TrackNodeDiamond = ({
    timestamp: { start, end },
    duration
}: {
    timestamp: { start: number; end?: number };
    duration: number;
}) => {
    const pct = (t: number) => `${(t / duration) * 100}%`;

    return (
        <div
            className="absolute inset-y-0"
            style={{
                left: pct(start),
                width: end === undefined ? 0 : pct(end - start)
            }}
        >
            <Tooltip
                tooltip={
                    <span className="whitespace-nowrap font-mono text-xs text-subtext">
                        {numToDuration(start) +
                            (end ? ` – ${numToDuration(end)}` : "")}
                    </span>
                }
                showCaret={false}
                tooltipClassName="translate-y-1/2 bg-surface-alt py-1 px-1 border-overlay border-2 mb-4"
            >
                {end !== undefined && (
                    <span className="absolute inset-x-1 top-1/2 h-px -translate-y-1/2 bg-info/60" />
                )}
                <span className="absolute left-0 top-1/2 size-[9px] -translate-x-1/2 -translate-y-1/2 rotate-45 bg-info" />
                {end !== undefined && (
                    <span className="absolute right-0 top-1/2 size-[6px] translate-x-1/2 -translate-y-1/2 rotate-45 border border-info/70" />
                )}
            </Tooltip>
        </div>
    );
};

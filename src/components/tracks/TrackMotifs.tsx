import { Diamond } from "#/components/misc/Diamond";
import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { Tooltip } from "#/components/misc/Tooltip";
import { getTrackCountByMotifSlug } from "#/lib/data/get-track-count-by-motif-slug";
import { unwrapOr } from "#/lib/result";
import type { TrackMotifResolved } from "#/lib/types/data/track";
import { Route } from "#/routes/_layout/tracks/$trackSlug";
import { numToDuration } from "#/lib/utils";
import { clipUrl } from "#/lib/utils/clip";
import { useClip } from "#/lib/hooks/useClipPlayback";
import { ClipButton } from "#/components/clips/ClipButton";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useRef } from "react";

export const TrackMotifs = () => {
    const track = Route.useLoaderData();
    return (
        <div>
            <SectionHead label="Motifs" num={2} className="w-full mb-2" />
            {track.motifs.length > 0 ? (
                <div className="divide-y divide-overlay flex flex-col items-center">
                    {track.motifs.map((m) => {
                        return <Motif key={m.motifSlug} motif={m} />;
                    })}
                </div>
            ) : (
                <SubmitChangeCallout>
                    This track does not feature any motifs.
                </SubmitChangeCallout>
            )}
        </div>
    );
};

const Motif = ({ motif }: { motif: TrackMotifResolved }) => {
    const { activeSrc } = useClip();
    const progressRef = useRef<HTMLDivElement>(null);
    const clipSrc = motif.clip && clipUrl(motif.clip);
    const backlinkCount = unwrapOr(
        getTrackCountByMotifSlug(motif.motifSlug),
        0
    );

    return (
        <motion.div
            className="relative pl-4 py-4 hover:bg-surface-alt transition-colors w-[98%] grid grid-cols-[22px_1fr]"
            initial="rest"
            whileHover="hover"
            animate={clipSrc && activeSrc === clipSrc ? "hover" : "rest"}
        >
            <motion.div
                className="absolute left-0 top-0 h-full w-0.5 bg-info"
                variants={{
                    rest: { opacity: 0 },
                    hover: { opacity: 1 }
                }}
                transition={{ type: "tween", duration: 0.15 }}
            />
            <Diamond filled={motif.origin} size={8} className="mt-3" />
            <div className="flex flex-col">
                <div className="flex gap-2 items-end">
                    {motif.origin && (
                        <div
                            aria-hidden
                            className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-r from-info/5.5 to-transparent to-85%"
                        />
                    )}
                    <Link
                        className="text-2xl hover:text-info transition-colors pb-1"
                        to="/motifs/$motifSlug"
                        params={{ motifSlug: motif.motifSlug }}
                    >
                        {motif.motif.name}
                    </Link>
                    {motif.motif.aka.length > 0 && (
                        <span className="mb-1 font-light text-subtext text-sm">
                            aka {motif.motif.aka.join(", ")}
                        </span>
                    )}
                </div>
                <div className="font-mono text-subtext tracking-wide lowercase text-[11px]">
                    <span>{motif.note}</span>
                </div>
                {motif.origin && (
                    <div className="py-1">
                        <span className="font-mono text-xs uppercase text-info tracking-wide">
                            Source
                        </span>
                    </div>
                )}
                <MotifTimestamps at={motif.at} />
                <div>
                    <span>{motif.motif.description}</span>
                </div>
                {clipSrc && (
                    <ClipButton
                        src={clipSrc}
                        label={`${motif.motif.name} snippet`}
                        progressRef={progressRef}
                        className="mt-3 self-start"
                    />
                )}
                <Link
                    className="uppercase font-sans tracking-[0.2em] text-[9px] text-subtext pb-1 pt-3 hover:text-info flex gap-1 items-center"
                    to="/motifs/$motifSlug"
                    params={{ motifSlug: motif.motifSlug }}
                >
                    <span>
                        {backlinkCount} other appearance
                        {backlinkCount > 1 ? "s" : ""}
                    </span>
                    <ArrowRightIcon size={12} />
                </Link>
            </div>
            {clipSrc && (
                <div
                    ref={progressRef}
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-info"
                />
            )}
        </motion.div>
    );
};

const MAX_TIMESTAMPS = 5;

const formatRange = ({ start, end }: TrackMotifResolved["at"][number]) =>
    numToDuration(start) + (end ? ` – ${numToDuration(end)}` : "");

const MotifTimestamps = ({ at }: { at: TrackMotifResolved["at"] }) => {
    const shown = at.slice(0, MAX_TIMESTAMPS);
    const overflow = at.slice(MAX_TIMESTAMPS);
    const itemClassName =
        "whitespace-nowrap font-mono text-xs text-subtext px-2 first:pl-0 last:pr-0";

    return (
        <div className="divide-x divide-subtext flex py-1">
            {shown.map((range) => (
                <span
                    key={`${range.start}-${range.end ?? ""}`}
                    className={itemClassName}
                >
                    {formatRange(range)}
                </span>
            ))}
            {overflow.length > 0 && (
                <Tooltip
                    tooltip={
                        <ul className="flex flex-col gap-0.5">
                            {overflow.map((range) => (
                                <li
                                    key={`${range.start}-${range.end ?? ""}`}
                                    className="whitespace-nowrap font-mono text-xs text-subtext"
                                >
                                    {formatRange(range)}
                                </li>
                            ))}
                        </ul>
                    }
                    showCaret={false}
                    className={`relative flex items-center ${itemClassName}`}
                    tooltipClassName="left-1/2 z-10 mb-1 bg-surface border-overlay border-2 px-2 py-1"
                >
                    <span
                        className="cursor-pointer hover:text-info transition-colors"
                        aria-label={`${overflow.length} more: ${overflow.map(formatRange).join(", ")}`}
                    >
                        +{overflow.length}
                    </span>
                </Tooltip>
            )}
        </div>
    );
};

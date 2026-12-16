import { ClipTimeline } from "#/components/clips/ClipTimeline";
import { ClipVolume } from "#/components/clips/ClipVolume";
import { useClipPlayback } from "#/lib/hooks/useClipPlayback";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const FADE = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.12 }
};

export const ClipButton = ({
    src,
    label,
    className = ""
}: {
    src: string;
    label: string;
    className?: string;
}) => {
    const {
        status,
        active,
        elapsed,
        duration,
        toggle,
        seek,
        seekBy,
        audioProps,
        progressRef
    } = useClipPlayback(src);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const playing = status !== "idle";

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                    setFocused(false);
            }}
            className={`inline-flex items-center gap-3 ${className}`}
        >
            <audio {...audioProps} />
            <div
                className={
                    "relative flex items-center gap-2 h-8 pl-2.5 pr-3 border text-subtext transition-colors " +
                    (active
                        ? "border-info bg-info/10"
                        : "border-overlay-alt hover:border-info")
                }
            >
                {/* ::before stretches the hit area over the whole box (plus slop on touch); the timeline sits above it */}
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={`${playing ? "Pause" : "Play"} ${label}`}
                    className={
                        "grid place-items-center cursor-pointer before:absolute before:inset-0 pointer-coarse:before:-inset-2 hover:text-info focus-visible:text-info transition-colors " +
                        (active ? "text-info" : "") +
                        (status === "loading" ? " animate-pulse" : "")
                    }
                >
                    {playing ? (
                        <PauseIcon size={12} weight="fill" />
                    ) : (
                        <PlayIcon size={12} weight="fill" />
                    )}
                </button>
                <div className="w-28">
                    <AnimatePresence mode="wait" initial={false}>
                        {active ? (
                            <motion.div
                                key="timeline"
                                {...FADE}
                                className="relative"
                            >
                                <ClipTimeline
                                    label={label}
                                    elapsed={elapsed}
                                    duration={duration}
                                    progressRef={progressRef}
                                    onSeek={seek}
                                    onSeekBy={seekBy}
                                />
                            </motion.div>
                        ) : (
                            <motion.span
                                key="label"
                                {...FADE}
                                aria-hidden
                                className="block whitespace-nowrap font-sans uppercase tracking-[0.2em] text-[10px]"
                            >
                                Play snippet
                            </motion.span>
                        )}
                    </AnimatePresence>
                </div>
            </div>
            <AnimatePresence initial={false}>
                {(playing || hovered || focused) && (
                    <motion.div key="volume" {...FADE}>
                        <ClipVolume className="w-28" />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

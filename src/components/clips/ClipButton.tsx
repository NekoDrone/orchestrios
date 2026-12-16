import { ClipVolume } from "#/components/clips/ClipVolume";
import { useClipPlayback } from "#/lib/hooks/useClipPlayback";
import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { RefObject } from "react";

const FADE = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.12 }
};

export const ClipButton = ({
    src,
    label,
    progressRef,
    className = ""
}: {
    src: string;
    label: string;
    progressRef?: RefObject<HTMLElement | null>;
    className?: string;
}) => {
    const { status, toggle, audioProps } = useClipPlayback({
        src,
        progressRef
    });
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const playing = status !== "idle";
    const showVolume = playing || hovered || focused;

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                    setFocused(false);
            }}
            className={
                "inline-flex items-center gap-2 h-8 pl-2.5 pr-3 border text-subtext transition-colors " +
                (playing ? "bg-info/10 " : "") +
                (showVolume ? "border-info" : "border-overlay-alt") +
                ` ${className}`
            }
        >
            <audio {...audioProps} />
            <button
                type="button"
                onClick={toggle}
                aria-label={`${playing ? "Pause" : "Play"} ${label}`}
                className={
                    "grid place-items-center cursor-pointer hover:text-info focus-visible:text-info transition-colors outline-none " +
                    (playing ? "text-info" : "") +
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
                    {showVolume ? (
                        <motion.div key="volume" {...FADE}>
                            <ClipVolume className="w-full" />
                        </motion.div>
                    ) : (
                        <motion.span
                            key="label"
                            {...FADE}
                            aria-hidden
                            onClick={toggle}
                            className="block cursor-pointer whitespace-nowrap font-sans uppercase tracking-[0.2em] text-[10px]"
                        >
                            Play snippet
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

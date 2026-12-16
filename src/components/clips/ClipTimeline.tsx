import { numToDuration } from "#/lib/utils";
import type { PointerEvent, RefObject } from "react";

export const ClipTimeline = ({
    label,
    elapsed,
    duration,
    progressRef,
    onSeek,
    onSeekBy
}: {
    label: string;
    elapsed: number;
    duration: number;
    progressRef: RefObject<HTMLDivElement | null>;
    onSeek: (fraction: number) => void;
    onSeekBy: (seconds: number) => void;
}) => {
    const seekFromPointer = (e: PointerEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        onSeek(Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1));
    };

    return (
        <div className="flex items-center gap-2 w-full">
            <div
                role="slider"
                tabIndex={0}
                aria-label={`${label} position`}
                aria-valuemin={0}
                aria-valuemax={Math.floor(duration)}
                aria-valuenow={elapsed}
                aria-valuetext={numToDuration(elapsed)}
                onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    seekFromPointer(e);
                }}
                onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId))
                        seekFromPointer(e);
                }}
                onKeyDown={(e) => {
                    if (e.key === "ArrowLeft") onSeekBy(-1);
                    else if (e.key === "ArrowRight") onSeekBy(1);
                    else return;
                    e.preventDefault();
                }}
                className="relative flex-1 h-4 cursor-pointer touch-none"
            >
                <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-overlay-alt" />
                <div
                    ref={progressRef}
                    style={{ transform: "scaleX(0)" }}
                    className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 origin-left bg-info"
                />
            </div>
            <span className="font-mono text-[10px] tabular-nums text-info">
                {numToDuration(elapsed)}
            </span>
        </div>
    );
};

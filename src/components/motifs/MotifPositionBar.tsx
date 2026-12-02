import type { TrackTimestamp } from "#/lib/types/data/track";
import { durationToNum, numToDuration } from "#/lib/utils";

/**
 * Where in a track a motif is heard: the track's length as a hairline, with each passage
 * marked on it. `detailed` adds a tick and label per minute, for when the bar stands alone.
 */
export const MotifPositionBar = ({
    duration: durationStr,
    at,
    detailed = false,
    className = ""
}: {
    /** The track's length, "m:ss". */
    duration: string;
    at: Array<TrackTimestamp>;
    detailed?: boolean;
    className?: string;
}) => {
    const duration = Math.max(1, durationToNum(durationStr));
    const pct = (t: number) => `${Math.min(100, (t / duration) * 100)}%`;

    const minutes: Array<number> = [];
    if (detailed) {
        for (let t = 60; t < duration; t += 60) minutes.push(t);
    }

    return (
        <div aria-hidden className={"relative " + className}>
            <div className={"relative " + (detailed ? "h-6" : "h-3")}>
                <span className="absolute inset-x-0 top-1/2 h-px bg-overlay-0" />
                <span className="absolute left-0 top-1/2 h-2 w-px -translate-y-1/2 bg-overlay-1" />
                <span className="absolute right-0 top-1/2 h-2 w-px -translate-y-1/2 bg-overlay-1" />
                {minutes.map((t) => (
                    <span
                        key={t}
                        className="absolute top-1/2 h-1.5 w-px -translate-y-1/2 bg-overlay-1"
                        style={{ left: pct(t) }}
                    />
                ))}
                {at.map(({ start, end }) => (
                    <span
                        key={start}
                        className="absolute inset-y-0"
                        style={{
                            left: pct(start),
                            width: end === undefined ? 0 : pct(end - start)
                        }}
                    >
                        {end !== undefined && (
                            <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-linear-to-r from-accent to-accent/40 shadow-[0_0_6px_var(--color-info)]" />
                        )}
                        <span
                            className={
                                "absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-accent " +
                                (detailed ? "size-[9px]" : "size-[6px]")
                            }
                        />
                    </span>
                ))}
            </div>
            {detailed && (
                <div className="relative h-5 font-mono text-[10px] tabular-nums text-subtext-0">
                    <span className="absolute left-0 top-1">0:00</span>
                    {/* Minutes too close to either end would crowd its label. */}
                    {minutes
                        .filter(
                            (t) => t > duration * 0.08 && t < duration * 0.9
                        )
                        .map((t) => (
                            <span
                                key={t}
                                className="absolute top-1 -translate-x-1/2"
                                style={{ left: pct(t) }}
                            >
                                {numToDuration(t)}
                            </span>
                        ))}
                    <span className="absolute right-0 top-1">
                        {numToDuration(duration)}
                    </span>
                </div>
            )}
        </div>
    );
};

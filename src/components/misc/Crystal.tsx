import type { CSSProperties } from "react";

/**
 * A single elongated crystal: a long taper over a short lower point, with
 * hairline facets. Drawn in `info` to match `ArcRule`'s diamond, unless given
 * a `color`, which tints the body, facets and glow alike.
 */
export const Crystal = ({
    height = 28,
    color,
    className = ""
}: {
    height?: number;
    /** Any CSS colour, e.g. a release's colour. Defaults to `info`. */
    color?: string;
    className?: string;
}) => {
    return (
        <svg
            aria-hidden
            viewBox="0 0 12 28"
            className={"overflow-visible " + className}
            style={
                {
                    height,
                    width: (height * 12) / 28,
                    "--crystal-color": color ?? "var(--color-info)"
                } as CSSProperties
            }
        >
            <polygon
                points="6,28 11,19 6,0 1,19"
                className="fill-(--crystal-color)/15 stroke-(--crystal-color) stroke-1 drop-shadow-[0_0_4px_var(--crystal-color)]"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
            />
            <polyline
                points="1,19 6,17 11,19"
                className="fill-none stroke-(--crystal-color)/60 stroke-1"
                vectorEffect="non-scaling-stroke"
            />
            <line
                x1="6"
                y1="17"
                x2="6"
                y2="0"
                className="stroke-(--crystal-color)/40 stroke-1"
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );
};

/**
 * A single elongated crystal: a long taper over a short lower point, with
 * hairline facets. Drawn in `info` to match `ArcRule`'s diamond.
 */
export const Crystal = ({
    height = 28,
    className = ""
}: {
    height?: number;
    className?: string;
}) => {
    return (
        <svg
            aria-hidden
            viewBox="0 0 12 28"
            className={"overflow-visible " + className}
            style={{ height, width: (height * 12) / 28 }}
        >
            <polygon
                points="6,28 11,19 6,0 1,19"
                className="fill-info/15 stroke-info stroke-1 drop-shadow-[0_0_4px_var(--color-info)]"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
            />
            <polyline
                points="1,19 6,17 11,19"
                className="fill-none stroke-info/60 stroke-1"
                vectorEffect="non-scaling-stroke"
            />
            <line
                x1="6"
                y1="17"
                x2="6"
                y2="0"
                className="stroke-info/40 stroke-1"
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );
};

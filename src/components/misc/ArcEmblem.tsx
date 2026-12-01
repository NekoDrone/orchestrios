import type { CSSProperties } from "react";

const CX = 400;
const BASE_Y = 200;

const STAFF_LINES = [90, 110, 130, 150, 170];

const ARC_RADIUS = 184;
const ARC_SPAN = 31;

const round = (n: number) => Math.round(n * 100) / 100;

const polar = (deg: number, r: number): [number, number] => {
    const rad = (deg * Math.PI) / 180;
    return [round(CX + r * Math.sin(rad)), round(BASE_Y - r * Math.cos(rad))];
};

const [ARC_X1, ARC_Y1] = polar(-ARC_SPAN, ARC_RADIUS);
const [ARC_X2, ARC_Y2] = polar(ARC_SPAN, ARC_RADIUS);
const ARC_PATH = `M ${ARC_X1} ${ARC_Y1} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${ARC_X2} ${ARC_Y2}`;

const pts = (...points: Array<[number, number]>) =>
    points.map(([x, y]) => `${x},${y}`).join(" ");

const diamond = (x: number, y: number, w: number, h: number) =>
    pts([x, y - h / 2], [x + w / 2, y], [x, y + h / 2], [x - w / 2, y]);

const TOP: [number, number] = [CX, 30];
const FOOT: [number, number] = [CX, BASE_Y - 4];
const WAIST_LEFT: [number, number] = [377, 126];
const WAIST_RIGHT: [number, number] = [423, 126];
const WAIST_FRONT: [number, number] = [408, 132];

const FACETS = [
    { points: pts(TOP, WAIST_LEFT, WAIST_FRONT), fill: "lit" },
    { points: pts(TOP, WAIST_FRONT, WAIST_RIGHT), fill: "shade" },
    { points: pts(WAIST_LEFT, FOOT, WAIST_FRONT), fill: "mid" },
    { points: pts(WAIST_FRONT, FOOT, WAIST_RIGHT), fill: "deep" }
] as const;

const SILHOUETTE = pts(TOP, WAIST_RIGHT, FOOT, WAIST_LEFT);
const LEFT_HALF = pts(TOP, WAIST_FRONT, FOOT, WAIST_LEFT);
const RIGHT_HALF = pts(TOP, WAIST_RIGHT, FOOT, WAIST_FRONT);

const SHARDS: Array<[number, number, number]> = [
    [128, 170, 0.35],
    [204, 110, 0.6],
    [262, 150, 0.45],
    [548, 90, 0.55],
    [616, 130, 0.7],
    [688, 150, 0.4]
];

const stop = (color: string, opacity: number): CSSProperties => ({
    stopColor: `var(--color-${color})`,
    stopOpacity: opacity
});

const verticalGradient = { x1: "0", y1: "0", x2: "0", y2: "1" } as const;

const BREATHE =
    "animate-breathe origin-center [transform-box:fill-box] motion-reduce:animate-none";

export const ArcEmblem = () => {
    return (
        <div aria-hidden className="relative -mx-7">
            <svg
                viewBox="0 0 800 240"
                preserveAspectRatio="xMidYMid slice"
                className="mx-auto block h-[220px] w-full max-w-[880px] sm:h-auto"
            >
                <defs>
                    <linearGradient id="arc-emblem-fade" x1="0" x2="1">
                        <stop offset="0" stopColor="#000" />
                        <stop offset="0.2" stopColor="#fff" />
                        <stop offset="0.8" stopColor="#fff" />
                        <stop offset="1" stopColor="#000" />
                    </linearGradient>
                    <mask id="arc-emblem-edges">
                        <rect
                            width="800"
                            height="240"
                            fill="url(#arc-emblem-fade)"
                        />
                    </mask>
                    <mask id="arc-emblem-outside-crystal">
                        <rect width="800" height="240" fill="#fff" />
                        <polygon points={SILHOUETTE} fill="#000" />
                    </mask>
                    <clipPath id="arc-emblem-left-half">
                        <polygon points={LEFT_HALF} />
                    </clipPath>
                    <clipPath id="arc-emblem-right-half">
                        <polygon points={RIGHT_HALF} />
                    </clipPath>

                    <radialGradient id="arc-emblem-halo">
                        <stop offset="0" style={stop("info", 0.16)} />
                        <stop offset="0.5" style={stop("info", 0.05)} />
                        <stop offset="1" style={stop("info", 0)} />
                    </radialGradient>
                    <radialGradient id="arc-emblem-core">
                        <stop offset="0" style={stop("info", 0.45)} />
                        <stop offset="0.6" style={stop("info", 0.1)} />
                        <stop offset="1" style={stop("info", 0)} />
                    </radialGradient>
                    <linearGradient id="arc-emblem-line" x1="0" x2="1">
                        <stop offset="0" style={stop("info", 0)} />
                        <stop offset="0.5" style={stop("info", 0.55)} />
                        <stop offset="1" style={stop("info", 0)} />
                    </linearGradient>
                    <linearGradient
                        id="arc-emblem-arc"
                        gradientUnits="userSpaceOnUse"
                        x1={ARC_X1}
                        x2={ARC_X2}
                        y1="0"
                        y2="0"
                    >
                        <stop offset="0" style={stop("info", 0.05)} />
                        <stop offset="0.5" style={stop("info", 0.5)} />
                        <stop offset="1" style={stop("info", 0.05)} />
                    </linearGradient>

                    <linearGradient
                        id="arc-emblem-facet-lit"
                        {...verticalGradient}
                    >
                        <stop offset="0" style={stop("info", 0.22)} />
                        <stop offset="1" style={stop("info", 0.06)} />
                    </linearGradient>
                    <linearGradient
                        id="arc-emblem-facet-shade"
                        {...verticalGradient}
                    >
                        <stop offset="0" style={stop("info", 0.08)} />
                        <stop offset="1" style={stop("canvas", 0.35)} />
                    </linearGradient>
                    <linearGradient
                        id="arc-emblem-facet-mid"
                        {...verticalGradient}
                    >
                        <stop offset="0" style={stop("info", 0.1)} />
                        <stop offset="1" style={stop("info", 0.02)} />
                    </linearGradient>
                    <linearGradient
                        id="arc-emblem-facet-deep"
                        {...verticalGradient}
                    >
                        <stop offset="0" style={stop("canvas", 0.55)} />
                        <stop offset="1" style={stop("canvas", 0.2)} />
                    </linearGradient>
                </defs>

                <ellipse
                    cx={CX}
                    cy={125}
                    rx={260}
                    ry={130}
                    fill="url(#arc-emblem-halo)"
                    className={BREATHE}
                />

                <g mask="url(#arc-emblem-edges)">
                    <g mask="url(#arc-emblem-outside-crystal)">
                        {STAFF_LINES.map((y) => (
                            <line
                                key={y}
                                x1={0}
                                y1={y}
                                x2={800}
                                y2={y}
                                className="stroke-overlay stroke-1"
                            />
                        ))}
                    </g>

                    <rect
                        x={0}
                        y={129.5}
                        width={800}
                        height={1}
                        fill="url(#arc-emblem-line)"
                    />

                    {SHARDS.map(([x, y, opacity]) => (
                        <polygon
                            key={`${x}-${y}`}
                            points={diamond(x, y, 6, 16)}
                            opacity={opacity}
                            className="fill-info/5 stroke-info stroke-1"
                        />
                    ))}
                </g>

                <ellipse
                    cx={CX}
                    cy={122}
                    rx={44}
                    ry={96}
                    fill="url(#arc-emblem-core)"
                    className={BREATHE}
                />

                {FACETS.map(({ points, fill }) => (
                    <polygon
                        key={fill}
                        points={points}
                        fill={`url(#arc-emblem-facet-${fill})`}
                    />
                ))}
                <g clipPath="url(#arc-emblem-left-half)">
                    {STAFF_LINES.map((y) => (
                        <line
                            key={y}
                            x1={360}
                            y1={y + 3}
                            x2={440}
                            y2={y + 3}
                            className="stroke-info/45 stroke-1"
                        />
                    ))}
                </g>
                <g clipPath="url(#arc-emblem-right-half)">
                    {STAFF_LINES.map((y) => (
                        <line
                            key={y}
                            x1={360}
                            y1={y - 2}
                            x2={440}
                            y2={y - 2}
                            className="stroke-overlay-alt/70 stroke-1"
                        />
                    ))}
                </g>
                <polygon
                    points={SILHOUETTE}
                    className="fill-none stroke-text/40 stroke-1 [stroke-linejoin:miter]"
                />
                <polyline
                    points={pts(TOP, WAIST_FRONT, FOOT)}
                    className="fill-none stroke-info/50 stroke-1"
                />
                <polyline
                    points={pts(WAIST_LEFT, WAIST_FRONT, WAIST_RIGHT)}
                    className="fill-none stroke-text/25 stroke-1"
                />

                <path
                    d={ARC_PATH}
                    fill="none"
                    stroke="url(#arc-emblem-arc)"
                    strokeWidth={1}
                />
            </svg>
        </div>
    );
};

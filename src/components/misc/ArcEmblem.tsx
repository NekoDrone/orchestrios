import type { SVGProps } from "react";

type Point = [number, number];
type Stop = [offset: number, color: string, opacity: number];

const W = 800;
const H = 240;
const CX = 400;
const BASE_Y = 200;

const STAFF = [90, 110, 130, 150, 170];

const pts = (...points: Array<Point>) =>
    points.map(([x, y]) => `${x},${y}`).join(" ");

const round = (n: number) => Math.round(n * 100) / 100;

/** A point `r` from (CX, BASE_Y), `deg` degrees off vertical. */
const polar = (deg: number, r: number): Point => {
    const rad = (deg * Math.PI) / 180;
    return [round(CX + r * Math.sin(rad)), round(BASE_Y - r * Math.cos(rad))];
};

const diamond = (x: number, y: number, w: number, h: number) =>
    pts([x, y - h / 2], [x + w / 2, y], [x, y + h / 2], [x - w / 2, y]);

const ARC_RADIUS = 184;
const [ARC_START, ARC_END] = [polar(-31, ARC_RADIUS), polar(31, ARC_RADIUS)];
const ARC_PATH = `M ${ARC_START} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${ARC_END}`;

/* An elongated octahedron, turned so its front edge sits right of centre. */
const TOP: Point = [CX, 30];
const FOOT: Point = [CX, BASE_Y - 4];
const LEFT: Point = [377, 126];
const RIGHT: Point = [423, 126];
const FRONT: Point = [408, 132];

const SILHOUETTE = pts(TOP, RIGHT, FOOT, LEFT);

const FACETS: Array<{ id: string; points: string; stops: Array<Stop> }> = [
    {
        id: "lit",
        points: pts(TOP, LEFT, FRONT),
        stops: [
            [0, "info", 0.22],
            [1, "info", 0.06]
        ]
    },
    {
        id: "shade",
        points: pts(TOP, FRONT, RIGHT),
        stops: [
            [0, "info", 0.08],
            [1, "canvas", 0.35]
        ]
    },
    {
        id: "mid",
        points: pts(LEFT, FOOT, FRONT),
        stops: [
            [0, "info", 0.1],
            [1, "info", 0.02]
        ]
    },
    {
        id: "deep",
        points: pts(FRONT, FOOT, RIGHT),
        stops: [
            [0, "canvas", 0.55],
            [1, "canvas", 0.2]
        ]
    }
];

/* Staff lines seen through each half of the crystal, bent by the glass. */
const REFRACTIONS = [
    {
        id: "left",
        points: pts(TOP, FRONT, FOOT, LEFT),
        dy: 3,
        className: "stroke-info/45"
    },
    {
        id: "right",
        points: pts(TOP, RIGHT, FOOT, FRONT),
        dy: -2,
        className: "stroke-overlay-alt/70"
    }
];

/** Crystal shards resting on the staff: [x, y, opacity]. */
const SHARDS: Array<[number, number, number]> = [
    [128, 170, 0.35],
    [204, 110, 0.6],
    [262, 150, 0.45],
    [548, 90, 0.55],
    [616, 130, 0.7],
    [688, 150, 0.4]
];

const GLOWS: Array<{ id: string; stops: Array<Stop> }> = [
    {
        id: "halo",
        stops: [
            [0, "info", 0.16],
            [0.5, "info", 0.05],
            [1, "info", 0]
        ]
    },
    {
        id: "core",
        stops: [
            [0, "info", 0.45],
            [0.6, "info", 0.1],
            [1, "info", 0]
        ]
    }
];

const LINES: Array<{
    id: string;
    stops: Array<Stop>;
    span?: SVGProps<SVGLinearGradientElement>;
}> = [
    {
        id: "needle",
        stops: [
            [0, "info", 0],
            [0.5, "info", 0.55],
            [1, "info", 0]
        ]
    },
    {
        id: "arc",
        stops: [
            [0, "info", 0.05],
            [0.5, "info", 0.5],
            [1, "info", 0.05]
        ],
        span: {
            gradientUnits: "userSpaceOnUse",
            x1: ARC_START[0],
            x2: ARC_END[0]
        }
    }
];

const ref = (id: string) => `arc-emblem-${id}`;
const url = (id: string) => `url(#${ref(id)})`;

const Stops = ({ stops }: { stops: Array<Stop> }) =>
    stops.map(([offset, color, opacity]) => (
        <stop
            key={offset}
            offset={offset}
            style={{ stopColor: `var(--color-${color})`, stopOpacity: opacity }}
        />
    ));

/** How strongly the aura shows, for the halo and the light in the crystal. */
const GLOW_OPACITY = 0.8;

export const ArcEmblem = () => {
    return (
        <div aria-hidden className="relative -mx-7">
            <svg
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="xMidYMid slice"
                className="mx-auto block h-[220px] w-full max-w-[880px] sm:h-auto"
            >
                <defs>
                    {/* masks read luminance, so these stay literal white and black */}
                    <linearGradient id={ref("fade")}>
                        <stop offset={0} stopColor="#000" />
                        <stop offset={0.2} stopColor="#fff" />
                        <stop offset={0.8} stopColor="#fff" />
                        <stop offset={1} stopColor="#000" />
                    </linearGradient>
                    <mask id={ref("edges")}>
                        <rect width={W} height={H} fill={url("fade")} />
                    </mask>
                    <mask id={ref("outside")}>
                        <rect width={W} height={H} fill="#fff" />
                        <polygon points={SILHOUETTE} fill="#000" />
                    </mask>

                    {GLOWS.map(({ id, stops }) => (
                        <radialGradient key={id} id={ref(id)}>
                            <Stops stops={stops} />
                        </radialGradient>
                    ))}
                    {LINES.map(({ id, stops, span }) => (
                        <linearGradient key={id} id={ref(id)} {...span}>
                            <Stops stops={stops} />
                        </linearGradient>
                    ))}
                    {FACETS.map(({ id, stops }) => (
                        <linearGradient key={id} id={ref(id)} x2={0} y2={1}>
                            <Stops stops={stops} />
                        </linearGradient>
                    ))}
                    {REFRACTIONS.map(({ id, points }) => (
                        <clipPath key={id} id={ref(id)}>
                            <polygon points={points} />
                        </clipPath>
                    ))}
                </defs>

                <ellipse
                    cx={CX}
                    cy={125}
                    rx={260}
                    ry={130}
                    fill={url("halo")}
                    opacity={GLOW_OPACITY}
                />

                <g mask={url("edges")}>
                    <g
                        mask={url("outside")}
                        className="stroke-overlay stroke-1"
                    >
                        {STAFF.map((y) => (
                            <line key={y} x2={W} y1={y} y2={y} />
                        ))}
                    </g>
                    <rect y={129.5} width={W} height={1} fill={url("needle")} />
                    <g className="fill-info/5 stroke-info stroke-1">
                        {SHARDS.map(([x, y, opacity]) => (
                            <polygon
                                key={x}
                                points={diamond(x, y, 6, 16)}
                                opacity={opacity}
                            />
                        ))}
                    </g>
                </g>

                <ellipse
                    cx={CX}
                    cy={122}
                    rx={44}
                    ry={96}
                    fill={url("core")}
                    opacity={GLOW_OPACITY}
                />

                {FACETS.map(({ id, points }) => (
                    <polygon key={id} points={points} fill={url(id)} />
                ))}
                {REFRACTIONS.map(({ id, dy, className }) => (
                    <g
                        key={id}
                        clipPath={url(id)}
                        className={`stroke-1 ${className}`}
                    >
                        {STAFF.map((y) => (
                            <line
                                key={y}
                                x1={CX - 40}
                                x2={CX + 40}
                                y1={y + dy}
                                y2={y + dy}
                            />
                        ))}
                    </g>
                ))}

                <g className="fill-none stroke-1">
                    <polygon
                        points={SILHOUETTE}
                        className="stroke-text/40 [stroke-linejoin:miter]"
                    />
                    <polyline
                        points={pts(TOP, FRONT, FOOT)}
                        className="stroke-info/50"
                    />
                    <polyline
                        points={pts(LEFT, FRONT, RIGHT)}
                        className="stroke-text/25"
                    />
                </g>

                <path d={ARC_PATH} fill="none" stroke={url("arc")} />
            </svg>
        </div>
    );
};

export const SITE_URL = "https://orchestrios.elpis.garden";
export const SITE_NAME = "Orchestrios";

export const DEFAULT_THEME_COLOR = "#07090f";

const DESCRIPTION_MAX = 160;

type SeoInput = {
    title: string;
    kind?: string;
    description: string;
    path: string;
    image?: { src: string; alt: string };
    themeColor?: string;
    type?: "website" | "music.song" | "music.album";
    noindex?: boolean;
};

const absolute = (url: string) =>
    url.startsWith("http") ? url : `${SITE_URL}${url}`;

export const clampDescription = (text: string, max = DESCRIPTION_MAX) => {
    const flat = text.replace(/\s+/g, " ").trim();
    if (flat.length <= max) return flat;
    const cut = flat.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(" ");
    return `${(lastSpace > max / 2 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, "")}…`;
};

export const listJoin = (items: ReadonlyArray<string>) =>
    items.length <= 1
        ? (items[0] ?? "")
        : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

export const plural = (n: number, one: string, many = `${one}s`) =>
    `${n} ${n === 1 ? one : many}`;

export const seo = ({
    title,
    kind,
    description,
    path,
    image,
    themeColor = DEFAULT_THEME_COLOR,
    type = "website",
    noindex = false
}: SeoInput) => {
    const fullTitle = [title, kind, title === SITE_NAME ? undefined : SITE_NAME]
        .filter(Boolean)
        .join(" · ");
    const desc = clampDescription(description);
    const url = `${SITE_URL}${path}`;

    const meta = [
        { title: fullTitle },
        { name: "description", content: desc },
        { name: "theme-color", content: themeColor },
        { property: "og:type", content: type },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
        ...(image
            ? [
                { property: "og:image", content: absolute(image.src) },
                { property: "og:image:alt", content: image.alt },
                { name: "twitter:image", content: absolute(image.src) },
                { name: "twitter:image:alt", content: image.alt }
            ]
            : []),
        ...(noindex ? [{ name: "robots", content: "noindex" }] : [])
    ];

    return {
        meta,
        links: noindex ? [] : [{ rel: "canonical", href: url }]
    };
};

export const notFoundSeo = (what: string, path: string) =>
    seo({
        title: `${what} not found`,
        description: `There's no ${what.toLowerCase()} by that name in the Orchestrios songbook.`,
        path,
        noindex: true
    });

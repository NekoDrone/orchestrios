/**
 * Per-page `<head>` tags: title, description, canonical URL, OpenGraph and Twitter
 * cards, and the embed accent colour. Every route's `head` returns `seo({...})`, so a
 * page that forgets a description fails to typecheck rather than shipping without one.
 *
 * Root (`__root.tsx`) emits the site-wide tags that never change (`og:site_name`,
 * `og:locale`); `HeadContent` dedupes meta by `name`/`property` with the deepest match
 * winning, but does NOT dedupe links, so `canonical` must only ever come from here.
 */

export const SITE_URL = "https://orchestrios.elpis.garden";
export const SITE_NAME = "Orchestrios";

/** The site's dark canvas; used for embeds and the browser chrome when a page has no release colour. */
export const DEFAULT_THEME_COLOR = "#07090f";

/** Search engines cut snippets at roughly this many characters. */
const DESCRIPTION_MAX = 160;

type SeoInput = {
    /** The page's own name, e.g. "Answers". The site name is appended (unless this is it). */
    title: string;
    /** What kind of page this is, e.g. "FFXIV track". Sits between title and site name. */
    kind?: string;
    description: string;
    /** Path from the site root, e.g. `/tracks/answers`. */
    path: string;
    /** Site-relative or absolute URL of a preview image. */
    image?: { src: string; alt: string };
    /** Accent for Discord's embed bar and mobile browser chrome. */
    themeColor?: string;
    type?: "website" | "music.song" | "music.album";
    /** Keep the page out of search results (not-found pages, search). */
    noindex?: boolean;
};

const absolute = (url: string) =>
    url.startsWith("http") ? url : `${SITE_URL}${url}`;

/** Trims to `max` characters on a word boundary, adding an ellipsis if anything was cut. */
export const clampDescription = (text: string, max = DESCRIPTION_MAX) => {
    const flat = text.replace(/\s+/g, " ").trim();
    if (flat.length <= max) return flat;
    const cut = flat.slice(0, max - 1);
    const lastSpace = cut.lastIndexOf(" ");
    return `${(lastSpace > max / 2 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, "")}…`;
};

/** "A", "A and B", "A, B and C". */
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
    // Matches the sitemap's spelling: `/` for home, no trailing slash elsewhere.
    const url = `${SITE_URL}${path}`;

    const meta = [
        { title: fullTitle },
        { name: "description", content: desc },
        { name: "theme-color", content: themeColor },
        { property: "og:type", content: type },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        // Small card: the images we have (album covers, release logos) are square-ish
        // or transparent, and would crop badly in the wide `summary_large_image` slot.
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

/** Head for a detail route whose loader threw `notFound()`. */
export const notFoundSeo = (what: string, path: string) =>
    seo({
        title: `${what} not found`,
        description: `There's no ${what.toLowerCase()} by that name in the Orchestrios songbook.`,
        path,
        noindex: true
    });

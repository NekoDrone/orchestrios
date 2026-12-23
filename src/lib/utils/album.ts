/**
 * Albums with cover art at `public/xiv/albums/<slug>.webp`. Listed by hand, since files in
 * `public` can't be globbed from the bundle; add a slug here when its cover is added.
 */
const ALBUMS_WITH_COVER: ReadonlySet<string> = new Set([
    "a-realm-reborn",
    "before-meteor",
    "before-the-fall",
    "heavensward",
    "stormblood",
    "shadowbringers",
    "death-unto-dawn",
    "endwalker",
    "growing-light",
    "dawntrail",
    "trail-to-the-heavens",
    "the-far-edge-of-fate"
]);

/** The album's cover art, or `undefined` when it has none yet. */
export const albumCover = (album: { slug: string }): string | undefined =>
    ALBUMS_WITH_COVER.has(album.slug)
        ? `/xiv/albums/${album.slug}.webp`
        : undefined;

/**
 * Splits "Before Meteor: FINAL FANTASY XIV Original Soundtrack" into its name and the
 * series subtitle, so lists can lead with the part that tells albums apart.
 */
export const albumTitleParts = (album: {
    title: string;
}): { name: string; subtitle?: string } => {
    const i = album.title.indexOf(": ");
    if (i === -1) return { name: album.title };
    return {
        name: album.title.slice(0, i),
        subtitle: album.title.slice(i + 2)
    };
};

// YAML dates parse as midnight UTC; format in UTC so they don't slip a day.
const dateFormat = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC"
});

/** "14 Aug 2013". */
export const albumReleaseDate = (album: { releasedAt: Date }): string =>
    dateFormat.format(album.releasedAt);

export const albumYear = (album: { releasedAt: Date }): number =>
    album.releasedAt.getUTCFullYear();

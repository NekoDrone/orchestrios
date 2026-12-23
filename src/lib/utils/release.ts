import type { Release } from "#/lib/types/data/releases";
import { releasesParsed } from "#/lib/load";

export const releaseSectionId = (slug: string): string => `release-${slug}`;

export const releaseMajor = (release: Release): string =>
    /^(\d+)\./.exec(release.slug)?.[1] ?? release.slug;

export const releasePatchLabel =(release: Release): string => {
    const match = /^(\d+)\.(\d+)_/.exec(release.slug);
    if (!match) return release.shorthand;
    const [, major, minor] = match;
    return `${major}.${minor.replace(/0+$/, "") || "0"}`;
};

/**
 * Releases with a logo at `public/xiv/logos/<slug>.webp`. Listed by hand, since files in
 * `public` can't be globbed from the bundle; add a slug here when its logo is added.
 */
const RELEASES_WITH_LOGO: ReadonlySet<string> = new Set([
    "1.00_vanilla",
    "2.00_a-realm-reborn",
    "2.10_a-realm-awoken",
    "2.20_through-the-maelstrom",
    "2.30_defenders-of-eorzea",
    "2.40_dreams-of-ice",
    "2.50_before-the-fall",
    "3.00_heavensward",
    "3.10_as-goes-light-so-goes-darkness",
    "3.20_the-gears-of-change",
    "3.30_revenge-of-the-horde",
    "3.40_soul-surrender",
    "3.50_the-far-edge-of-fate",
    "4.00_stormblood",
    "4.10_the-legend-returns",
    "4.20_rise-of-a-new-sun",
    "4.30_under-the-moonlight",
    "4.40_prelude-in-violet",
    "4.50_a-requiem-for-heroes",
    "5.00_shadowbringers",
    "5.10_vows-of-virtue-deeds-of-cruelty",
    "5.20_echoes-of-a-fallen-star",
    "5.30_reflections-in-crystal",
    "5.40_futures-rewritten",
    "5.50_death-unto-dawn",
    "6.00_endwalker",
    "6.10_newfound-adventure",
    "6.20_buried-memory",
    "6.30_gods-revel-lands-tremble",
    "6.40_the-dark-throne",
    "6.50_growing-light",
    "7.00_dawntrail",
    "7.10_crossroads",
    "7.20_seekers-of-eternity",
    "7.30_the-promise-of-tomorrow",
    "7.40_into-the-mist",
    "7.50_trail-to-the-heavens"
]);

export const releaseLogo = (
    release: Release
): { src: string; name: string; slug: string } | undefined => {
    const major = /^(\d+)\./.exec(release.slug)?.[1];
    const expansion = releasesParsed.find(
        (r) =>
            r.slug.startsWith(`${major}.00_`) && RELEASES_WITH_LOGO.has(r.slug)
    );
    const owner = RELEASES_WITH_LOGO.has(release.slug) ? release : expansion;
    return (
        owner && {
            src: `/xiv/logos/${owner.slug}.webp`,
            name: owner.name,
            slug: owner.slug
        }
    );
};

/** The release's own logo, with no fallback to its expansion's. */
export const releaseOwnLogo = (release: Release): string | undefined =>
    RELEASES_WITH_LOGO.has(release.slug)
        ? `/xiv/logos/${release.slug}.webp`
        : undefined;

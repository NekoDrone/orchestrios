import type { Release } from "#/lib/types/data/releases";
import { releasesParsed } from "#/lib/load";

export const releaseSectionId = (slug: string): string => `release-${slug}`;

export const releasePatchLabel = (release: Release): string => {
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
    "3.50_the-far-edge-of-fate"
]);

export const releaseLogo = (
    release: Release
): { src: string; name: string } | undefined => {
    const major = /^(\d+)\./.exec(release.slug)?.[1];
    const expansion = releasesParsed.find(
        (r) =>
            r.slug.startsWith(`${major}.00_`) && RELEASES_WITH_LOGO.has(r.slug)
    );
    const owner = RELEASES_WITH_LOGO.has(release.slug) ? release : expansion;
    return owner && { src: `/xiv/logos/${owner.slug}.webp`, name: owner.name };
};

/** The release's own logo, with no fallback to its expansion's. */
export const releaseOwnLogo = (release: Release): string | undefined =>
    RELEASES_WITH_LOGO.has(release.slug)
        ? `/xiv/logos/${release.slug}.webp`
        : undefined;

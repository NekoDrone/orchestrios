import type { Release } from "#/lib/types/data/releases";

export const releaseSectionId = (slug: string): string => `release-${slug}`;

export const releasePatchLabel = (release: Release): string => {
    const match = /^(\d+)\.(\d+)_/.exec(release.slug);
    if (!match) return release.shorthand;
    const [, major, minor] = match;
    return `${major}.${minor.replace(/0+$/, "") || "0"}`;
};

import type { Release } from "#/lib/types/data/releases";

// Kept apart from `utils/track` so UI code can use these without pulling in the
// data loader (which imports `utils/track` itself, so that would be a cycle).

type Catalogued = {
    title: string;
    kind: "track" | "jingle";
    order?: number;
    release: Pick<Release, "shorthand">;
};

/** "ARR-042" for a soundtrack track; "ARR-JNG" for a jingle, which has no position. */
export const trackCode = (track: Catalogued) =>
    track.kind === "jingle" || track.order === undefined
        ? `${track.release.shorthand}-JNG`
        : `${track.release.shorthand}-${String(track.order).padStart(3, "0")}`;

/** Soundtrack tracks by position, then jingles alphabetically. Same-release only. */
export const compareTrackOrder = (a: Catalogued, b: Catalogued) => {
    const aJingle = a.kind === "jingle" || a.order === undefined;
    const bJingle = b.kind === "jingle" || b.order === undefined;
    if (aJingle !== bJingle) return aJingle ? 1 : -1;
    if (aJingle) return a.title.localeCompare(b.title);
    return (a.order ?? 0) - (b.order ?? 0);
};

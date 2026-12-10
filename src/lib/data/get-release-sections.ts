import { tracksParsed } from "#/lib/load";
import { searchTrackSlugs } from "#/lib/search/songbook";
import type { Release } from "#/lib/types/data/releases";
import { sortTracksByRelease } from "#/lib/utils/track";

export type ReleaseSection = {
    release: Release;
    tracks: typeof tracksParsed;
};

export const getReleaseSections = ({
    originsOnly,
    query = ""
}: {
    originsOnly: boolean;
    query?: string;
}): Array<ReleaseSection> => {
    const matching = query.trim() === "" ? null : searchTrackSlugs(query);

    return sortTracksByRelease(tracksParsed)
        .map(([, tracks]) => ({
            release: tracks[0].release,
            tracks: tracks.filter(
                (t) =>
                    (!originsOnly || t.motifs.some((m) => m.origin)) &&
                    (!matching || matching.has(t.slug))
            )
        }))
        .filter(({ tracks }) => tracks.length !== 0);
};

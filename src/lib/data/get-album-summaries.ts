import { albumsParsed, tracksParsed } from "#/lib/load";
import { albumYear } from "#/lib/utils/album";

type ParsedAlbum = (typeof albumsParsed)[number];
type ParsedTrack = (typeof tracksParsed)[number];

export type AlbumSummary = {
    album: ParsedAlbum;
    /** Catalogued tracks that appear on the album, in album order. */
    tracks: Array<{ track: ParsedTrack; number: number }>;
};

const collator = new Intl.Collator(undefined, {
    sensitivity: "base",
    numeric: true
});

export const byDate = (a: AlbumSummary, b: AlbumSummary) =>
    a.album.releasedAt.getTime() - b.album.releasedAt.getTime() ||
    collator.compare(a.album.title, b.album.title);

export const byName = (a: AlbumSummary, b: AlbumSummary) =>
    collator.compare(a.album.title, b.album.title);

export const byTrackCount = (a: AlbumSummary, b: AlbumSummary) =>
    b.tracks.length - a.tracks.length || byDate(a, b);

export const albumSummaries: ReadonlyArray<AlbumSummary> = albumsParsed
    .map((album) => ({
        album,
        tracks: tracksParsed
            .flatMap((track) =>
                track.albums
                    .filter((a) => a.albumSlug === album.slug)
                    .map((a) => ({ track, number: a.track }))
            )
            .sort((a, b) => a.number - b.number)
    }))
    .sort(byDate);

/** Matches the title, the release year, or the title of any track on the album. */
export const getAlbumSummaries = ({
    query = ""
}: { query?: string } = {}): Array<AlbumSummary> => {
    const q = query.trim().toLowerCase();
    if (q === "") return [...albumSummaries];

    return albumSummaries.filter(({ album, tracks }) =>
        [
            album.title,
            String(albumYear(album)),
            ...tracks.map(({ track }) => track.title)
        ].some((field) => field.toLowerCase().includes(q))
    );
};

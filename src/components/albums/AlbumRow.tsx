import { Diamond } from "#/components/misc/Diamond";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import type { AlbumSummary } from "#/lib/data/get-album-summaries";
import {
    albumCover,
    albumReleaseDate,
    albumTitleParts
} from "#/lib/utils/album";
import { releasePatchLabel } from "#/lib/utils/release";
import { trackCode } from "#/lib/utils/track-code";
import { ArrowUpRightIcon, PlusIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { Fragment, useState } from "react";

/**
 * Shared by the rows and the column header above them, so the two line up. Unlike the
 * other lists, the first column holds the cover art, so rows are much taller.
 */
export const ALBUM_ROW_GRID =
    "grid grid-cols-[80px_minmax(0,1fr)_104px_52px_12px] gap-5 items-center pl-3 pr-[10px]";

/** How many tracks the expanded row lists before folding the rest behind "Show all". */
const TRACKS_SHOWN = 8;

export const AlbumRow = ({ summary }: { summary: AlbumSummary }) => {
    const [open, setOpen] = useState(false);
    const [showAll, setShowAll] = useState(false);
    const { album, tracks } = summary;
    const links = album.links ?? [];
    const { name, subtitle } = albumTitleParts(album);
    const cover = albumCover(album);
    const panelId = `album-${album.slug}-details`;
    const toggle = () => setOpen((o) => !o);

    const shown = showAll ? tracks : tracks.slice(0, TRACKS_SHOWN);
    const hidden = tracks.length - shown.length;
    // The releases the album's catalogued tracks come from, in first-seen order.
    const patches = [
        ...new Set(tracks.map(({ track }) => releasePatchLabel(track.release)))
    ];

    return (
        <li className={"group/row" + (open ? " bg-text/3" : "")}>
            {/* The whole row toggles on click; the button is the keyboard and screen
                reader route to the same thing. */}
            <div
                className={
                    ALBUM_ROW_GRID +
                    " py-3 cursor-pointer transition-colors duration-180 ease-[ease] hover:bg-text/3"
                }
                onClick={toggle}
            >
                <div
                    className={
                        "size-20 border border-solid overflow-hidden flex items-center justify-center transition-colors duration-180 " +
                        (cover
                            ? "border-text/13 bg-canvas group-hover/row:border-accent/40"
                            : "border-dashed border-overlay-0 bg-surface0/30")
                    }
                >
                    {cover ? (
                        // The title sits right beside it, so the art is decorative here.
                        <img
                            src={cover}
                            alt=""
                            width={80}
                            height={80}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover"
                        />
                    ) : (
                        <Diamond filled={false} size={8} />
                    )}
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-serif text-[22px] leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
                        {name}
                    </span>
                    {subtitle && (
                        <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-subtext-0 whitespace-nowrap overflow-hidden text-ellipsis">
                            {subtitle}
                        </span>
                    )}
                </div>
                <span className="font-mono text-[12px] tabular-nums text-subtext-1">
                    {albumReleaseDate(album)}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-subtext-1 text-right">
                    {tracks.length}
                </span>
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    aria-label={`${open ? "Hide" : "Show"} details for ${album.title}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        toggle();
                    }}
                    className="appearance-none bg-transparent border-0 p-0 flex justify-center cursor-pointer"
                >
                    <PlusIcon
                        size={12}
                        className={
                            "transition-all group-hover/row:text-accent group-hover/row:-rotate-45 " +
                            (open ? "text-accent -rotate-45" : "text-subtext-1")
                        }
                    />
                </button>
            </div>

            <div
                id={panelId}
                className={
                    "grid transition-all " +
                    (open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")
                }
                role="region"
                aria-label={`Details for ${album.title}`}
                inert={!open}
            >
                <div className="overflow-hidden">
                    {/* Indented to the title column: 12px row padding + 80px cover + 20px gap. */}
                    <div className="pt-0.5 pl-[112px] pb-6 pr-12 flex flex-col gap-4">
                        <p className="text-[16px] text-subtext-1 m-0 font-medium">
                            {album.title}, released {albumReleaseDate(album)}.
                        </p>

                        {tracks.length > 0 && (
                            <p className="text-[11px] tracking-widest m-0 font-mono text-subtext-1">
                                {tracks.length}{" "}
                                {tracks.length === 1 ? "track" : "tracks"}{" "}
                                catalogued · from {patches.join(", ")}
                            </p>
                        )}

                        {tracks.length > 0 ? (
                            <div>
                                <p className="text-[10px] tracking-[0.28em] uppercase font-mono text-subtext-0 m-0 pb-2 border-b border-overlay-0">
                                    Tracklist
                                </p>
                                <ol className="list-none m-0 p-0 divide-y divide-overlay-0">
                                    {shown.map(({ track, number }) => (
                                        <li
                                            key={`${track.slug}-${number}`}
                                            className="grid grid-cols-[32px_minmax(0,1fr)_auto] gap-x-4 items-center py-2.5"
                                        >
                                            <span className="font-mono text-xs tabular-nums text-subtext-0">
                                                {String(number).padStart(
                                                    2,
                                                    "0"
                                                )}
                                            </span>
                                            <Link
                                                to="/tracks/$trackSlug"
                                                params={{
                                                    trackSlug: track.slug
                                                }}
                                                className="font-serif text-[18px] leading-tight hover:text-accent transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                                            >
                                                {track.title}
                                            </Link>
                                            <span className="font-mono text-xs tracking-wide text-subtext-0">
                                                {trackCode(track)}
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                                {hidden > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setShowAll(true)}
                                        className="appearance-none bg-transparent border-0 p-0 mt-3 cursor-pointer uppercase font-sans tracking-[0.2em] text-[9px] text-subtext-0 hover:text-accent transition-colors"
                                    >
                                        Show all {tracks.length} tracks
                                    </button>
                                )}
                            </div>
                        ) : (
                            <SubmitChangeCallout
                                prompt="Know the tracklist?"
                                className="italic text-[15px] text-text/50 m-0"
                            >
                                No track has been linked to this album yet.
                            </SubmitChangeCallout>
                        )}

                        {links.length > 0 && (
                            <p className="text-[11px] tracking-widest m-0 font-mono flex gap-2">
                                <span className="text-subtext-1">Listen —</span>
                                {links.map((l, i) => (
                                    <Fragment key={l.url}>
                                        <a
                                            href={l.url}
                                            className="hover:text-accent transition-colors flex"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {l.source}{" "}
                                            <span>
                                                <ArrowUpRightIcon size={8} />
                                            </span>
                                        </a>
                                        {i < links.length - 1 && (
                                            <span className="text-subtext-0">
                                                ·
                                            </span>
                                        )}
                                    </Fragment>
                                ))}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </li>
    );
};

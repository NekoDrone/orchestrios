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

export const ALBUM_ROW_GRID =
    "grid grid-cols-[56px_minmax(0,1fr)_auto_12px] md:grid-cols-[80px_minmax(0,1fr)_104px_52px_12px] gap-3 md:gap-5 items-center pl-3 pr-[10px]";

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
    const patches = [
        ...new Set(tracks.map(({ track }) => releasePatchLabel(track.release)))
    ];

    return (
        <li className={"group/row" + (open ? " bg-text/3" : "")}>
            <div
                className={
                    ALBUM_ROW_GRID +
                    " py-3 cursor-pointer transition-colors duration-180 ease-[ease] hover:bg-text/3"
                }
                onClick={toggle}
            >
                <div
                    className={
                        "size-14 md:size-20 border border-solid overflow-hidden flex items-center justify-center transition-colors duration-180 " +
                        (cover
                            ? "border-text/13 bg-canvas group-hover/row:border-info/40"
                            : "border-dashed border-overlay bg-surface-alt/30")
                    }
                >
                    {cover ? (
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
                    <Link
                        to="/albums/$albumSlug"
                        params={{ albumSlug: album.slug }}
                        className="self-start max-w-full font-serif text-[19px] md:text-[22px] leading-tight whitespace-nowrap overflow-hidden text-ellipsis hover:text-info transition-colors"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {name}
                    </Link>
                    {subtitle && (
                        <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-subtext whitespace-nowrap overflow-hidden text-ellipsis">
                            {subtitle}
                        </span>
                    )}
                </div>
                <span className="hidden md:block font-mono text-[12px] tabular-nums text-subtext">
                    {albumReleaseDate(album)}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-subtext text-right">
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
                            "transition-all group-hover/row:text-info group-hover/row:-rotate-45 " +
                            (open ? "text-info -rotate-45" : "text-subtext")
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
                    <div className="pt-0.5 pl-3 pr-3 md:pl-[112px] md:pr-12 pb-6 flex flex-col gap-4">
                        <p className="text-[16px] text-subtext m-0 font-medium">
                            {album.title}, released {albumReleaseDate(album)}.
                        </p>

                        {tracks.length > 0 && (
                            <p className="text-[11px] tracking-widest m-0 font-mono text-subtext">
                                {tracks.length}{" "}
                                {tracks.length === 1 ? "track" : "tracks"}{" "}
                                catalogued · from {patches.join(", ")}
                            </p>
                        )}

                        {tracks.length > 0 ? (
                            <div>
                                <p className="text-[10px] tracking-[0.28em] uppercase font-mono text-subtext m-0 pb-2 border-b border-overlay">
                                    Tracklist
                                </p>
                                <ol className="list-none m-0 p-0 divide-y divide-overlay">
                                    {shown.map(({ track, number }) => (
                                        <li
                                            key={`${track.slug}-${number}`}
                                            className="grid grid-cols-[32px_minmax(0,1fr)_auto] gap-x-4 items-center py-2.5"
                                        >
                                            <span className="font-mono text-xs tabular-nums text-subtext">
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
                                                className="font-serif text-[18px] leading-tight hover:text-info transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                                            >
                                                {track.title}
                                            </Link>
                                            <span className="font-mono text-xs tracking-wide text-subtext">
                                                {trackCode(track)}
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                                {hidden > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setShowAll(true)}
                                        className="appearance-none bg-transparent border-0 p-0 mt-3 cursor-pointer uppercase font-sans tracking-[0.2em] text-[9px] text-subtext hover:text-info transition-colors"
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
                            <p className="text-[11px] tracking-widest m-0 font-mono flex flex-wrap gap-2">
                                <span className="text-subtext">Listen —</span>
                                {links.map((l, i) => (
                                    <Fragment key={l.url}>
                                        <a
                                            href={l.url}
                                            className="hover:text-info transition-colors flex"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            {l.source}{" "}
                                            <span>
                                                <ArrowUpRightIcon size={8} />
                                            </span>
                                        </a>
                                        {i < links.length - 1 && (
                                            <span className="text-subtext">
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

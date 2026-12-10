import { Diamond } from "#/components/misc/Diamond";
import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { getReleaseBySlug } from "#/lib/data/get-release-by-slug";
import { unwrap } from "#/lib/result";
import { albumCover, albumTitleParts, albumYear } from "#/lib/utils/album";
import { humaniseSourceType } from "#/lib/utils/data";
import { Route } from "#/routes/_layout/tracks/$trackSlug";
import { ArrowRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";

export const TrackActivities = () => {
    return (
        <div>
            <SectionHead label="Plays in" num={3} className="w-full mb-2" />
            <PlaysIn />
            <SectionHead label="Albums" num={4} className="w-full mb-2" />
            <Albums />
            <SectionHead label="Sources" num={5} className="w-full mb-2" />
            <Sources />
        </div>
    );
};

const PlaysIn = () => {
    const track = Route.useLoaderData();
    return (
        <div className="pb-12 flex flex-col gap-2">
            {track.playsIn.length > 0 ? (
                track.playsIn.map((a) => {
                    const activityRelease = unwrap(
                        getReleaseBySlug(a.activity.releaseSlug),
                    );
                    return (
                        <div
                            key={a.activitySlug}
                            className="border border-overlay-0 bg-surface0 px-4 py-4 flex flex-col gap-1"
                        >
                            <Link
                                to="/activities/$activitySlug"
                                params={{ activitySlug: a.activitySlug }}
                                className="hover:text-accent transition-colors text-lg"
                            >
                                {a.activity.name}
                            </Link>
                            <span className="font-mono uppercase tracking-widest text-xs text-subtext-0">
                                {a.activity.type} · {activityRelease.name} —{" "}
                                {activityRelease.year}
                            </span>{" "}
                            <span className="text-subtext-1 italic text-sm tracking-wide">
                                {a.note}
                            </span>{" "}
                            {/* FIXME: this is pointing to an activity where it should be pointing to a release instead. */}
                            <Link
                                className="uppercase font-sans tracking-[0.2em] text-[9px] text-subtext-0 py-1 hover:text-accent flex gap-1 items-center"
                                to="/activities/$activitySlug"
                                params={{ activitySlug: activityRelease.slug }}
                            >
                                <span>See more</span>
                                <ArrowRightIcon size={12} />
                            </Link>
                        </div>
                    );
                })
            ) : (
                <SubmitChangeCallout>
                    ...nowhere! This track does not play in an activity.
                </SubmitChangeCallout>
            )}
        </div>
    );
};

const Albums = () => {
    const track = Route.useLoaderData();
    return (
        <div className="pb-12 flex flex-col gap-2">
            {track.albums.length > 0 ? (
                track.albums.map((a) => {
                    const cover = albumCover({ slug: a.albumSlug });
                    const { name } = albumTitleParts(a.album);
                    return (
                        <div
                            key={`${a.albumSlug}-${a.track}`}
                            className="border border-overlay-0 bg-surface0 p-3 flex gap-4 items-center"
                        >
                            {/* The name beside it is the link; the cover repeats it for the pointer. */}
                            <Link
                                to="/albums/$albumSlug"
                                params={{ albumSlug: a.albumSlug }}
                                tabIndex={-1}
                                aria-hidden="true"
                                className={
                                    "shrink-0 size-16 border overflow-hidden flex items-center justify-center transition-colors " +
                                    (cover
                                        ? "border-text/13 bg-canvas hover:border-accent/40"
                                        : "border-dashed border-overlay-0 bg-surface0/30")
                                }
                            >
                                {cover ? (
                                    <img
                                        src={cover}
                                        alt=""
                                        width={64}
                                        height={64}
                                        loading="lazy"
                                        decoding="async"
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <Diamond filled={false} size={6} />
                                )}
                            </Link>
                            <div className="flex flex-col gap-1 min-w-0">
                                <Link
                                    to="/albums/$albumSlug"
                                    params={{ albumSlug: a.albumSlug }}
                                    className="hover:text-accent transition-colors text-lg leading-tight"
                                >
                                    {name}
                                </Link>
                                <span className="font-mono uppercase tracking-widest text-xs text-subtext-0">
                                    Track {String(a.track).padStart(2, "0")} ·{" "}
                                    {albumYear(a.album)}
                                </span>
                                {a.note && (
                                    <span className="text-subtext-1 italic text-sm tracking-wide">
                                        {a.note}
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })
            ) : (
                <SubmitChangeCallout prompt="Know where it's from?">
                    This track hasn't been linked to an album yet.
                </SubmitChangeCallout>
            )}
        </div>
    );
};

const Sources = () => {
    const track = Route.useLoaderData();
    return (
        <div className="pb-4 flex flex-col gap-2">
            {track.links && track.links.length > 0 ? (
                track.links.map((l) => {
                    return (
                        <div key={l.url} className="flex gap-3 items-center">
                            <Diamond filled={true} size={4} />
                            <a
                                href={l.url}
                                className="hover:text-accent transition-colors text-lg flex gap-1 items-center"
                                target="_blank"
                            >
                                {humaniseSourceType(l.source)}
                                <ArrowUpRightIcon size={10} />
                            </a>
                        </div>
                    );
                })
            ) : (
                <SubmitChangeCallout>
                    No sources have been listed for this track.
                </SubmitChangeCallout>
            )}
        </div>
    );
};

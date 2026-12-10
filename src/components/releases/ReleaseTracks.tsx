import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { CollapsibleBody } from "#/components/page/CollapsibleBody";
import { TrackRow } from "#/components/tracks/TrackRow";
import { Route } from "#/routes/_layout/releases/$releaseSlug";
import { CaretDownIcon } from "@phosphor-icons/react";
import { useState } from "react";

/** The release's soundtrack in order, with its jingles folded away underneath. */
export const ReleaseTracks = () => {
    const { release, tracks, jingles } = Route.useLoaderData();
    const [jinglesExpanded, setJinglesExpanded] = useState(false);
    const jinglesId = `release-${release.slug}-jingles`;

    return (
        <section className="pt-16" aria-label="Tracks">
            <SectionHead label="Tracks" num={1} />
            {tracks.length === 0 && jingles.length === 0 ? (
                <SubmitChangeCallout prompt="Know them?">
                    No track from {release.name} has been catalogued yet.
                </SubmitChangeCallout>
            ) : (
                <>
                    <div
                        className="text-[10px] tracking-[0.28em] uppercase pt-0 pr-[10px] pb-[12px] pl-1 border-b border-text/13 font-mono text-subtext-0 grid grid-cols-[86px_1.5fr_1.25fr_1.05fr_108px_26px] gap-4 items-baseline"
                        aria-hidden="true"
                    >
                        <span>No.</span>
                        <span>Title</span>
                        <span>Composers</span>
                        <span>Heard in</span>
                        <span className="text-right">Motifs</span>
                        <span />
                    </div>
                    <ul className="divide-y divide-overlay-0 list-none m-0 p-0">
                        {tracks.map((t) => (
                            <TrackRow track={t} key={t.slug} />
                        ))}
                    </ul>
                    {jingles.length > 0 && (
                        <div className="border-t border-overlay-0">
                            <button
                                type="button"
                                className="group flex w-full items-center gap-2 appearance-none bg-transparent border-0 text-left pl-3 py-2 cursor-pointer font-mono text-[10.5px] uppercase tracking-[0.24em] text-subtext-0 hover:text-accent transition-colors"
                                aria-expanded={jinglesExpanded}
                                aria-controls={jinglesId}
                                onClick={() => setJinglesExpanded((e) => !e)}
                            >
                                Jingles · {jingles.length}
                                <CaretDownIcon
                                    size={10}
                                    className={
                                        "transition-transform" +
                                        (jinglesExpanded ? "" : " -rotate-90")
                                    }
                                />
                            </button>
                            <CollapsibleBody
                                id={jinglesId}
                                expanded={jinglesExpanded}
                            >
                                <ul className="divide-y divide-overlay-0 list-none m-0 p-0">
                                    {jingles.map((t) => (
                                        <TrackRow track={t} key={t.slug} />
                                    ))}
                                </ul>
                            </CollapsibleBody>
                        </div>
                    )}
                </>
            )}
        </section>
    );
};

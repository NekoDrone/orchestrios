import { CollapsibleBody } from "#/components/page/CollapsibleBody";
import { ReleaseSectionHeader } from "#/components/page/ReleaseSectionHeader";
import { TrackRow } from "#/components/tracks/TrackRow";
import type { tracksParsed } from "#/lib/load";
import type { Release } from "#/lib/types/data/releases";
import { releasePatchLabel, releaseSectionId } from "#/lib/utils/release";
import { compareTrackOrder } from "#/lib/utils/track-code";
import { CaretDownIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState } from "react";

export const ByRelease = ({
    release,
    tracks
}: {
    release: Release;
    tracks: Array<(typeof tracksParsed)[number]>;
}) => {
    const [expanded, setExpanded] = useState(true);
    const [jinglesExpanded, setJinglesExpanded] = useState(false);
    const bodyId = `${releaseSectionId(release.slug)}-body`;
    const jinglesId = `${releaseSectionId(release.slug)}-jingles`;
    const sorted = tracks.toSorted(compareTrackOrder);
    const tracksSorted = sorted.filter((t) => t.kind !== "jingle");
    const jingles = sorted.filter((t) => t.kind === "jingle");
    const tracksWithOrigins = sorted.filter((t) =>
        t.motifs.some((m) => m.origin)
    );
    return (
        <motion.section
            id={releaseSectionId(release.slug)}
            // Focusable so a jump from the spine lands here; scroll-mt matches the spine's
            // own `top-27` so the heading settles level with it instead of at the edge.
            tabIndex={-1}
            className="pb-4 scroll-mt-27 outline-none"
            initial={{ opacity: 0, y: -24 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
        >
            <ReleaseSectionHeader
                label={releasePatchLabel(release)}
                name={release.name}
                year={release.year}
                expanded={expanded}
                onToggle={() => setExpanded((e) => !e)}
                controls={bodyId}
            >
                {tracksSorted.length}{" "}
                {tracksSorted.length === 1 ? "track" : "tracks"} ·{" "}
                {jingles.length > 0 && (
                    <>
                        {jingles.length}{" "}
                        {jingles.length === 1 ? "jingle" : "jingles"} ·{" "}
                    </>
                )}
                {tracksWithOrigins.length}{" "}
                {tracksWithOrigins.length === 1 ? "source" : "sources"}
            </ReleaseSectionHeader>

            <CollapsibleBody id={bodyId} expanded={expanded}>
                <ul className="divide-y divide-overlay-0">
                    {tracksSorted.map((t) => (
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
                            <ul className="divide-y divide-overlay-0">
                                {jingles.map((t) => (
                                    <TrackRow track={t} key={t.slug} />
                                ))}
                            </ul>
                        </CollapsibleBody>
                    </div>
                )}
            </CollapsibleBody>
        </motion.section>
    );
};

import { CollapsibleBody } from "#/components/page/CollapsibleBody";
import { ReleaseSectionHeader } from "#/components/page/ReleaseSectionHeader";
import { ReleaseRow } from "#/components/releases/ReleaseRow";
import { majorOf } from "#/lib/data/get-release-summaries";
import type { ExpansionSection } from "#/lib/data/get-release-summaries";
import { motion } from "motion/react";
import { useState } from "react";

/** One expansion's group on the releases page: its `x.0` and the patches after it. */
export const ByExpansion = ({
    section: { expansion, releases }
}: {
    section: ExpansionSection;
}) => {
    const [expanded, setExpanded] = useState(false);
    const bodyId = `expansion-${expansion.slug}-body`;
    const trackCount = releases.reduce((n, r) => n + r.tracks.length, 0);
    const major = majorOf(expansion);

    return (
        <motion.section
            className="pb-4"
            initial={{ opacity: 0, y: -24 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
        >
            <ReleaseSectionHeader
                label={major !== undefined ? `${major}.x` : undefined}
                name={expansion.name}
                expanded={expanded}
                onToggle={() => setExpanded((e) => !e)}
                controls={bodyId}
            >
                {releases.length}{" "}
                {releases.length === 1 ? "release" : "releases"} · {trackCount}{" "}
                {trackCount === 1 ? "track" : "tracks"}
            </ReleaseSectionHeader>

            <CollapsibleBody id={bodyId} expanded={expanded}>
                <ul className="divide-y divide-overlay list-none m-0 p-0">
                    {releases.map((s) => (
                        <ReleaseRow key={s.release.slug} summary={s} />
                    ))}
                </ul>
            </CollapsibleBody>
        </motion.section>
    );
};

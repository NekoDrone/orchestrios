import { MotifRow } from "#/components/motifs/MotifRow";
import { CollapsibleBody } from "#/components/page/CollapsibleBody";
import { ReleaseSectionHeader } from "#/components/page/ReleaseSectionHeader";
import type { MotifSummary } from "#/lib/data/get-motif-summaries";
import type { Release } from "#/lib/types/data/releases";
import { releasePatchLabel } from "#/lib/utils/release";
import { motion } from "motion/react";
import { useState } from "react";

/**
 * One group on the motifs page: the motifs whose source track came out in `release`.
 * `release` is undefined for the motifs not heard in any track yet. Rows arrive sorted.
 */
export const ByOriginRelease = ({
    release,
    motifs
}: {
    release?: Release;
    motifs: Array<MotifSummary>;
}) => {
    const [expanded, setExpanded] = useState(true);
    const bodyId = `motifs-${release?.slug ?? "unheard"}-body`;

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
                label={release && releasePatchLabel(release)}
                name={release?.name ?? "Not yet heard"}
                year={release?.year}
                expanded={expanded}
                onToggle={() => setExpanded((e) => !e)}
                controls={bodyId}
            >
                {motifs.length} {motifs.length === 1 ? "motif" : "motifs"}
            </ReleaseSectionHeader>

            <CollapsibleBody id={bodyId} expanded={expanded}>
                <ul className="divide-y divide-overlay-0 list-none m-0 p-0">
                    {motifs.map((s) => (
                        <MotifRow key={s.motif.slug} summary={s} />
                    ))}
                </ul>
            </CollapsibleBody>
        </motion.section>
    );
};

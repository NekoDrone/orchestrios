import { ActivityRow } from "#/components/activities/ActivityRow";
import { ReleaseSectionHeader } from "#/components/page/ReleaseSectionHeader";
import type { ActivitySection } from "#/lib/data/get-activity-sections";
import { ACTIVITY_TYPE_PLURAL } from "#/lib/search/songbook";
import { activityTypeSectionId } from "#/lib/utils/activity";
import { CollapsibleBody } from "#/components/page/CollapsibleBody";
import { motion } from "motion/react";
import { useState } from "react";

/** One activity type's group on the activities page. Rows arrive already sorted. */
export const ByActivityType = ({
    section: { type, activities }
}: {
    section: ActivitySection;
}) => {
    const [expanded, setExpanded] = useState(true);
    const bodyId = `${activityTypeSectionId(type)}-body`;
    const trackCount = new Set(
        activities.flatMap(({ tracks }) =>
            tracks.map(({ track }) => track.slug)
        )
    ).size;

    return (
        <motion.section
            id={activityTypeSectionId(type)}
            className="pb-4"
            initial={{ opacity: 0, y: -24 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
        >
            <ReleaseSectionHeader
                name={ACTIVITY_TYPE_PLURAL[type]}
                expanded={expanded}
                onToggle={() => setExpanded((e) => !e)}
                controls={bodyId}
            >
                {activities.length}{" "}
                {activities.length === 1 ? "activity" : "activities"} ·{" "}
                {trackCount} {trackCount === 1 ? "track" : "tracks"}
            </ReleaseSectionHeader>

            <CollapsibleBody id={bodyId} expanded={expanded}>
                <ul className="divide-y divide-overlay-0 list-none m-0 p-0">
                    {activities.map((s) => (
                        <ActivityRow key={s.activity.slug} summary={s} />
                    ))}
                </ul>
            </CollapsibleBody>
        </motion.section>
    );
};

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * The part of a section that a collapsible `ReleaseSectionHeader` shows and hides.
 * Height animates between closed and its natural size; reduced motion is honoured by
 * the app-wide `MotionConfig`.
 */
export const CollapsibleBody = ({
    id,
    expanded,
    children
}: {
    /** Referenced by the header's `controls`. */
    id: string;
    expanded: boolean;
    children: ReactNode;
}) => (
    <AnimatePresence initial={false}>
        {expanded && (
            <motion.div
                key="body"
                id={id}
                className="overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
            >
                {children}
            </motion.div>
        )}
    </AnimatePresence>
);

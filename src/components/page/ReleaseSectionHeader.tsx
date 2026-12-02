import type { ReactNode } from "react";

/**
 * The heading of one release's group on an index page: patch number, name and year, a
 * hairline, then a short tally on the right.
 */
export const ReleaseSectionHeader = ({
    label,
    name,
    year,
    children
}: {
    /** The short code before the name, e.g. a patch number. Left out when not given. */
    label?: string;
    name: string;
    year?: number;
    /** The tally on the right, e.g. "12 tracks · 1 source". */
    children: ReactNode;
}) => {
    return (
        <header className="flex align-baseline items-center gap-4 mb-2">
            {label !== undefined && (
                <span className="text-accent font-mono w-16 shrink-0 text-[13px]">
                    {label}
                </span>
            )}
            {/* TODO: Resolve full release object, then change this h2 to a link component that brings you to the release page. */}
            <h2 className="font-medium text-2xl m-0">{name}</h2>
            {year !== undefined && (
                <span className="text-subtext-1">{year}</span>
            )}
            <span className="flex-1 h-px bg-overlay-0" />
            <span className="text-subtext-1">{children}</span>
        </header>
    );
};

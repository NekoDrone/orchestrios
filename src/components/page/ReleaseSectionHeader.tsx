import { CaretDownIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";

/**
 * The heading of one release's group on an index page: patch number, name and year, a
 * hairline, then a short tally on the right.
 *
 * Pass `onToggle` to make it collapsible: a caret after the tally shows and hides the
 * section (pair it with `CollapsibleBody`, whose id goes in `controls`). The whole row
 * is clickable; the caret is the button keyboard and screen-reader users reach.
 */
export const ReleaseSectionHeader = ({
    label,
    name,
    year,
    expanded = true,
    onToggle,
    controls,
    children
}: {
    /** The short code before the name, e.g. a patch number. Left out when not given. */
    label?: string;
    name: string;
    year?: number;
    /** Whether the section's body is showing. Only meaningful with `onToggle`. */
    expanded?: boolean;
    /** Makes the header a toggle for its section. */
    onToggle?: () => void;
    /** The id of the element this header shows and hides. */
    controls?: string;
    /** The tally on the right, e.g. "12 tracks · 1 source". */
    children: ReactNode;
}) => {
    return (
        <header
            className={
                "group flex align-baseline items-baseline md:items-center gap-4 mb-2" +
                (onToggle ? " cursor-pointer select-none" : "")
            }
            onClick={onToggle}
        >
            {label !== undefined && (
                <span className="text-info font-mono w-12 md:w-16 shrink-0 text-[13px]">
                    {label}
                </span>
            )}
            <div className="flex-1 min-w-0 flex flex-col gap-0.5 md:flex-row md:items-center md:gap-4">
                <div className="flex items-baseline md:items-center gap-3 md:gap-4 min-w-0">
                    {/* TODO: Resolve full release object, then change this h2 to a link component that brings you to the release page. */}
                    <h2 className="font-medium text-xl md:text-2xl m-0">
                        {name}
                    </h2>
                    {year !== undefined && (
                        <span className="text-subtext">{year}</span>
                    )}
                </div>
                <span className="hidden md:block flex-1 h-px bg-overlay" />
                <span className="text-subtext text-sm md:text-base">
                    {children}
                </span>
            </div>
            {onToggle && (
                <button
                    type="button"
                    // The header's own click handler already toggles.
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggle();
                    }}
                    aria-expanded={expanded}
                    aria-controls={controls}
                    aria-label={`${expanded ? "Collapse" : "Expand"} ${name}`}
                    className="appearance-none bg-transparent border-0 p-0 cursor-pointer flex items-center text-subtext transition-colors duration-200 ease-[ease] group-hover:text-info"
                >
                    <CaretDownIcon
                        aria-hidden="true"
                        className={
                            "transition-transform duration-200 ease-[ease] " +
                            (expanded ? "" : "rotate-90")
                        }
                    />
                </button>
            )}
        </header>
    );
};

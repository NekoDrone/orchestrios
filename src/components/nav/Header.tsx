import { DropdownModal } from "#/components/dropdown/DropdownModal";
import { SongbookSearch } from "#/components/search/SongbookSearch";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

interface NavItemBase {
    label: string;
    type: "link" | "dropdown";
}

interface NavItemLink extends NavItemBase {
    type: "link";
    href: string;
}

interface NavItemDropdown extends NavItemBase {
    type: "dropdown";
    dropdownItems: Array<NavItemLink>;
}

type NavItem = NavItemLink | NavItemDropdown;

const TOP_LEVEL_ITEM =
    "font-sans whitespace-nowrap text-[10px] tracking-[0.2em] md:text-[11px] md:tracking-[0.28em] font-light uppercase text-subtext transition-colors duration-200 hover:text-info";

const BROWSE_BY_NAV_ITEMS: Array<NavItemLink> = [
    { label: "Track", href: "/tracks", type: "link" },
    { label: "Motif", href: "/motifs", type: "link" },
    { label: "Activity", href: "/activities", type: "link" },
    { label: "Release", href: "/releases", type: "link" },
    { label: "Album", href: "/albums", type: "link" }
];

const NAV_ITEMS: Array<NavItem> = [
    {
        label: "Browse By",
        type: "dropdown",
        dropdownItems: BROWSE_BY_NAV_ITEMS
    },
    {
        label: "About",
        href: "/about",
        type: "link"
    }
];

export const Header = () => {
    const [showDropdown, setShowDropdown] = useState(false);

    return (
        <header className="flex max-w-full items-center gap-5 md:gap-9 border-b border-overlay px-7 py-5">
            <Link
                to="/"
                className="font-sans text-[13px] uppercase tracking-[0.34em] text-info"
            >
                Orchestrios
            </Link>

            <nav
                aria-label="Primary"
                className="ml-auto gap-4 md:gap-6 flex items-center"
            >
                {NAV_ITEMS.map((item) =>
                    item.type === "link" ? (
                        <div className="inline-block" key={item.label}>
                            <Link
                                to={item.href}
                                preload="intent"
                                preloadIntentProximity={30}
                                className={TOP_LEVEL_ITEM}
                            >
                                {item.label}
                            </Link>
                        </div>
                    ) : (
                        <DropdownModal
                            buttonComponent={
                                <div className={TOP_LEVEL_ITEM}>
                                    {item.label}
                                </div>
                            }
                            className="flex flex-col gap-3 bg-surface-alt border-overlay border p-3 mt-2 ml-1"
                            key={item.label}
                            showDropdownState={showDropdown}
                            setShowDropdownState={setShowDropdown}
                        >
                            {item.dropdownItems.map((dropdownItem) => (
                                <Link
                                    to={dropdownItem.href}
                                    className="font-sans text-[11px] font-light uppercase tracking-[0.28em] text-subtext transition-colors duration-200 hover:text-info"
                                    onClick={() => setShowDropdown(false)}
                                    key={dropdownItem.label}
                                >
                                    {dropdownItem.label}
                                </Link>
                            ))}
                        </DropdownModal>
                    )
                )}
            </nav>

            <SongbookSearch shortcuts className="hidden md:block" />
            <Link
                to="/search"
                aria-label="Search the songbook"
                className="text-subtext transition-colors duration-200 hover:text-info md:hidden"
            >
                <MagnifyingGlassIcon size={16} />
            </Link>
        </header>
    );
};

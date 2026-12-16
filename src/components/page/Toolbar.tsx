import { DropdownModal } from "#/components/dropdown/DropdownModal";
import { Diamond } from "#/components/misc/Diamond";
import type { Enumify } from "#/lib/utils";
import { CaretDownIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";

export const SortStrategy = {
    RELEASE: "Release",
    TITLE: "Title",
    COMPOSER: "Composer",
    DATE: "Date"
} as const;
export type SortStrategy = Enumify<typeof SortStrategy>;

export const Toolbar = <S extends string>({
    query,
    setQuery,
    originsOnly = false,
    setOriginsOnly,
    sortStrategy,
    setSortStrategy,
    sortOptions,
    defaultSort,
    placeholder,
    searchLabel,
    noun,
    numberFound
}: {
    query: string;
    setQuery: Dispatch<SetStateAction<string>>;
    /** The "Sources only" toggle is shown only when a setter is given. */
    originsOnly?: boolean;
    setOriginsOnly?: Dispatch<SetStateAction<boolean>>;
    sortStrategy: S;
    setSortStrategy: Dispatch<SetStateAction<S>>;
    sortOptions: ReadonlyArray<S>;
    /** What "reset" returns the sort to. */
    defaultSort: S;
    placeholder?: string;
    searchLabel: string;
    /** What's being counted, for the "n found" note. */
    noun: { singular: string; plural: string };
    numberFound: number;
}) => {
    const [showSortDropdown, setShowSortDropdown] = useState(false);

    return (
        <div className="flex items-center flex-wrap mt-8 gap-4 justify-between">
            <div className="flex items-center flex-wrap gap-4">
                <label className="flex items-center w-full md:w-auto border border-text/13 bg-surface-alt/50 px-[14px] py-[11px] transition-colors duration-200 ease-[ease] focus-within:border-info/40">
                    <input
                        className="bg-transparent border-0 outline-0 text-text font-mono font-light text-[12.5px] w-full min-w-0 md:w-[330px] md:max-w-[60vw] placeholder:text-text/50"
                        type="search"
                        placeholder={placeholder}
                        aria-label={searchLabel}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </label>
                {setOriginsOnly && (
                    <button
                        className={
                            "appearance-none bg-transparent border border-text/13 text-text/70 font-sans font-normal text-[11px] tracking-[0.24em] uppercase px-[18px] py-[12px] inline-flex items-center gap-[10px] transition-colors duration-200 ease-[ease] hover:border-info/40 hover:text-text" +
                            (originsOnly ? " border-info text-info" : "")
                        }
                        aria-pressed={originsOnly}
                        onClick={() => setOriginsOnly(!originsOnly)}
                    >
                        <Diamond filled={originsOnly} size={7} /> Sources only
                    </button>
                )}
                <DropdownModal
                    buttonComponent={
                        <div
                            role="button"
                            className="appearance-none bg-transparent border border-text/13 text-text/70 font-sans font-normal text-[11px] tracking-[0.24em] uppercase px-[18px] py-[12px] inline-flex items-center gap-[10px] transition-colors duration-200 ease-[ease] hover:border-info/40 hover:text-text"
                        >
                            Sorted by {sortStrategy} <CaretDownIcon />
                        </div>
                    }
                    className="flex flex-col gap-3 bg-surface border-overlay border p-3 mt-2 ml-1 items-start"
                    showDropdownState={showSortDropdown}
                    setShowDropdownState={setShowSortDropdown}
                >
                    {sortOptions.map((strategy) => (
                        <div
                            role="button"
                            className="font-sans text-[11px] font-light uppercase tracking-[0.28em] text-subtext transition-colors duration-200 hover:text-info"
                            onClick={() => {
                                setSortStrategy(strategy);
                                setShowSortDropdown(false);
                            }}
                            key={strategy}
                        >
                            {strategy}
                        </div>
                    ))}
                </DropdownModal>
                <button
                    className={
                        "transition-colors " +
                        (query !== "" ||
                        originsOnly ||
                        sortStrategy !== defaultSort
                            ? "text-subtext hover:text-info"
                            : "text-overlay-alt")
                    }
                    onClick={() => {
                        setQuery("");
                        setOriginsOnly?.(false);
                        setSortStrategy(defaultSort);
                    }}
                >
                    reset
                </button>
            </div>{" "}
            <div className="flex gap-2 items-center">
                <AnimatePresence initial={false}>
                    {(query !== "" || originsOnly) && (
                        <motion.div
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 24 }}
                            transition={{ duration: 0.1, ease: "easeOut" }}
                        >
                            <p className="text-subtext italic">
                                {numberFound}{" "}
                                {numberFound === 1
                                    ? noun.singular
                                    : noun.plural}{" "}
                                found.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
                <Diamond filled={query !== "" || originsOnly} />
            </div>
        </div>
    );
};

import { Atmosphere } from "#/components/misc/Atmosphere";
import { Crystal } from "#/components/misc/Crystal";
import { FinalBarline } from "#/components/misc/FinalBarline";
import { RuleMark } from "#/components/misc/RuleMark";
import { useAtmosphere } from "#/lib/hooks/useAtmosphere";
import { toRomanYear } from "#/lib/utils";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

const BOOK_LINKS = [
    { label: "Tracks", to: "/tracks" },
    { label: "Motifs", to: "/motifs" },
    { label: "Releases", to: "/releases" },
    { label: "Albums", to: "/albums" },
    { label: "About", to: "/about" }
] as const;

const ELSEWHERE_LINKS = [
    { label: "Square Enix", href: "https://www.finalfantasyxiv.com/" },
    {
        label: "Bluesky",
        href: "https://bsky.app/profile/serenity.elpis.garden"
    },
    { label: "Twitter (X)", href: "https://x.com/the_goldweaver" },
    {
        label: "Source on GitHub",
        href: "https://github.com/NekoDrone/orchestrios"
    }
] as const;

export const Footer = () => {
    const { bottomColor } = useAtmosphere();

    return (
        <footer className="px-7 pb-8 text-text relative">
            <div className="mx-auto max-w-[1080px]">
                <FinalBarline />

                <div className="grid gap-x-12 gap-y-12 py-14 md:grid-cols-[1.6fr_1fr_1fr]">
                    {/* Bookplate */}
                    <div>
                        <Link
                            to="/"
                            className="font-sans text-[13px] uppercase tracking-[0.34em] text-info transition-colors duration-200 hover:text-accent-alt"
                        >
                            Orchestrios
                        </Link>
                        <p className="mt-5 max-w-[34ch] text-[15px] leading-relaxed text-subtext-1">
                            A songbook for XIV. Every track, motif, placement,
                            and note is meticulously catalogued so that you can
                            find exactly what tune is stuck in your head.
                        </p>{" "}
                        <p className="mt-5 max-w-[34ch] text-[15px] leading-relaxed text-subtext-1">
                            <span className="text-warning">
                                Full of spoilers!!!
                            </span>{" "}
                            If you haven't finished the Main Scenario Quest,
                            come back once you have.
                        </p>
                        <p className="mt-3 text-sm italic text-subtext-0">
                            Inspired by the{" "}
                            <a
                                href="https://eorzeasongbook.com/"
                                target="_blank"
                                rel="noreferrer"
                                className="group text-subtext-0 transition-colors duration-200 hover:text-accent cursor-pointer underline"
                            >
                                Eorzea Songbook
                            </a>
                            .
                        </p>
                    </div>

                    {/* Contents */}
                    <nav aria-label="The book">
                        <ColumnLabel>The Book</ColumnLabel>
                        <ul className="mt-5 space-y-3">
                            {BOOK_LINKS.map((link) => (
                                <li key={link.to}>
                                    <Link
                                        to={link.to}
                                        className="text-subtext-1 transition-colors duration-200 hover:text-accent"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* Elsewhere */}
                    <nav aria-label="Elsewhere">
                        <ColumnLabel>Elsewhere</ColumnLabel>
                        <ul className="mt-5 space-y-3">
                            {ELSEWHERE_LINKS.map((link) => (
                                <li key={link.href}>
                                    <a
                                        href={link.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group text-subtext-1 transition-colors duration-200 hover:text-accent"
                                    >
                                        {link.label}
                                        <span
                                            aria-hidden="true"
                                            className="ml-1.5 inline-block font-sans text-[10px] text-subtext-0 transition-colors duration-200 group-hover:text-accent"
                                        >
                                            ↗
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
                <RuleMark />
                <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-5 pt-8">
                    <div>
                        <p className="max-w-[56ch] text-sm leading-relaxed text-subtext-1">
                            All audio is © 2010 – {new Date().getFullYear()},
                            Square Enix Co. Ltd. Orchestrios is unaffiliated fan
                            work.
                        </p>

                        <p className="mt-3 font-sans text-[10.5px] uppercase tracking-[0.3em] text-subtext-0">
                            Live, Die, Know.
                        </p>
                    </div>
                    <div className="flex items-end flex-col gap-2">
                        <p className="font-mono text-[12px] font-light tracking-[0.4em] text-subtext-0">
                            {toRomanYear(new Date())}
                        </p>
                    </div>
                </div>
                <div className="mt-12 flex justify-center">
                    <Crystal height={28} />
                </div>
            </div>
            <Atmosphere
                variant="bottom"
                positioning="absolute"
                color={bottomColor}
            />
        </footer>
    );
};

const ColumnLabel = ({ children }: { children: ReactNode }) => {
    return (
        <div className="font-sans text-[10.5px] uppercase tracking-[0.3em] text-subtext-0">
            {children}
        </div>
    );
};

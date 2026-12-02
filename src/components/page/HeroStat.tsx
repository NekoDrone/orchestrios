import type { ReactNode } from "react";

/**
 * One figure in a detail page's hero, e.g. "Heard in 12 tracks". Renders a `dt`/`dd`
 * pair, so place it inside a `dl`.
 */
export const HeroStat = ({
    label,
    children
}: {
    label: string;
    children: ReactNode;
}) => (
    <div className="flex flex-col gap-1">
        <dt className="font-mono text-[10px] uppercase tracking-[0.28em] text-subtext-0">
            {label}
        </dt>
        <dd className="m-0 font-serif text-[30px] leading-none flex items-baseline gap-2">
            {children}
        </dd>
    </div>
);

/** The italic word after a hero figure: "tracks", "A Realm Reborn". */
export const HeroStatUnit = ({ children }: { children: ReactNode }) => (
    <span className="font-serif italic text-[17px] text-subtext-1">
        {children}
    </span>
);

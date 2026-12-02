import type { Release } from "#/lib/types/data/releases";
import { releasePatchLabel } from "#/lib/utils/release";

/**
 * The landing page's spoiler warning. Names the newest catalogued release when
 * there is one, since that's how far the spoilers reach.
 */
export const SpoilerNotice = ({
    latestRelease
}: {
    latestRelease?: Release;
}) => {
    return (
        <aside
            aria-label="Spoiler warning"
            className="relative mx-auto max-w-[560px] rounded-[2px] border border-warning/40 bg-warning/5 px-6 pb-5 pt-4 text-center backdrop-blur-[2px]"
        >
            <span
                aria-hidden
                className="absolute inset-x-6 -top-px h-px bg-linear-to-r from-transparent via-warning/70 to-transparent"
            />
            <p className="font-sans text-[10.5px] font-light uppercase tracking-[0.3em] indent-[0.3em] text-warning">
                Spoiler warning
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-text/85">
                The information in Orchestrios is, obviously, full of spoilers.
                If you haven't finished the Main Scenario Quest yet, you should
                turn back now. You have been warned.
            </p>
        </aside>
    );
};

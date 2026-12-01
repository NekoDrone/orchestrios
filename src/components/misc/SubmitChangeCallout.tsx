import { TextLink } from "#/components/misc/TextLink";
import type { ReactNode } from "react";

const REPO_URL = "https://github.com/NekoDrone/orchestrios";

/**
 * The note shown in place of something empty, explaining why and pointing at the repo:
 * "<children> <prompt> Submit a change."
 *
 * `className` replaces the default styling rather than adding to it, so a caller can
 * restyle it without fighting the defaults.
 */
export const SubmitChangeCallout = ({
    children,
    prompt = "Disagree?",
    className = "m-0 italic text-sm text-subtext-0 tracking-wide",
}: {
    children: ReactNode;
    prompt?: string;
    className?: string;
}) => {
    return (
        <p className={className}>
            {children} {prompt}{" "}
            <TextLink href={REPO_URL}>Submit a change</TextLink>.
        </p>
    );
};

import { TextLink } from "#/components/misc/TextLink";
import { notesToHast } from "#/lib/markdown";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import type { Components } from "hast-util-to-jsx-runtime";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";

const components: Partial<Components> = {
    p: ({ node: _, ...props }) => (
        <p
            className="m-0 text-[17px] leading-relaxed text-subtext/85"
            {...props}
        />
    ),
    a: ({ node: _, href = "", children }) => (
        <TextLink href={href}>{children}</TextLink>
    ),
    ul: ({ node: _, ...props }) => (
        <ul
            className="m-0 pl-5 list-disc flex flex-col gap-1 text-[17px] leading-relaxed text-subtext/85"
            {...props}
        />
    ),
    ol: ({ node: _, ...props }) => (
        <ol
            className="m-0 pl-5 list-decimal flex flex-col gap-1 text-[17px] leading-relaxed text-subtext/85"
            {...props}
        />
    ),
    blockquote: ({ node: _, ...props }) => (
        <blockquote
            className="m-0 border-l border-text/13 pl-4 italic flex flex-col gap-4"
            {...props}
        />
    )
};

// parse `notes` in a track/motif/activity yaml as markdown
export const Notes = ({ source }: { source: string }) =>
    toJsxRuntime(notesToHast(source), { Fragment, jsx, jsxs, components });

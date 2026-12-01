import { createLink } from "@tanstack/react-router";
import type { LinkComponent, LinkComponentProps } from "@tanstack/react-router";
import { motion } from "motion/react";
import type { HTMLMotionProps } from "motion/react";
import type { ReactElement, ReactNode } from "react";

const needle = {
    rest: { scaleX: 0, opacity: 0 },
    hover: { scaleX: 1, opacity: 1 }
};

type TextLinkAnchorProps = Omit<HTMLMotionProps<"a">, "children"> & {
    children?: ReactNode;
};

const TextLinkAnchor = ({
    children,
    className = "",
    ...props
}: TextLinkAnchorProps) => {
    return (
        <motion.a
            {...props}
            initial="rest"
            animate="rest"
            whileHover="hover"
            whileFocus="hover"
            className={
                "relative inline-block text-info transition-colors duration-200 hover:text-accent-alt focus-visible:text-accent-alt " +
                className
            }
        >
            {children}
            <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-info/35"
            />
            <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left bg-linear-to-r from-info/0 via-info to-text shadow-[0_0_6px_var(--color-info)]"
                variants={needle}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
        </motion.a>
    );
};

const CreatedTextLink = createLink(TextLinkAnchor);

type RouteTextLinkProps = LinkComponentProps<typeof TextLinkAnchor>;
type ExternalTextLinkProps = TextLinkAnchorProps & { href: string; to?: never };

/** Either a typed route link (`to`) or an external link (`href`). */
type TextLinkComponent = LinkComponent<typeof TextLinkAnchor> &
    ((props: ExternalTextLinkProps) => ReactElement);

const isExternal = (
    props: RouteTextLinkProps | ExternalTextLinkProps
): props is ExternalTextLinkProps =>
    "href" in props && typeof props.href === "string" && !props.to;

export const TextLink = ((
    props: RouteTextLinkProps | ExternalTextLinkProps
) => {
    if (isExternal(props)) {
        return <TextLinkAnchor target="_blank" rel="noreferrer" {...props} />;
    }

    return <CreatedTextLink preload="intent" {...props} />;
}) as TextLinkComponent;

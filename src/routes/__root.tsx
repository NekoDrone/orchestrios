import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";

import appCss from "../styles.css?url";
import { Providers } from "#/lib/providers";
import { Footer } from "#/components/nav/Footer";
import { Header } from "#/components/nav/Header";
import { NotFound } from "#/components/page/NotFound";

export const Route = createRootRoute({
    head: ({ matches }) => ({
        meta: [
            {
                charSet: "utf-8",
            },
            {
                name: "viewport",
                content: "width=device-width, initial-scale=1",
            },
            {
                title: matches.some(isNotFound)
                    ? "Orchestrios - Not found"
                    : "Orchestrios - Eorzea's Newest Songbook",
            },
        ],
        links: [
            {
                rel: "stylesheet",
                href: appCss,
            },
        ],
    }),
    shellComponent: RootDocument,
    notFoundComponent: RootNotFound,
});

/**
 * Whether this match is showing a 404: either its loader threw `notFound()`, or the
 * URL matched no route and the router picked this match to show it (`_notFound`).
 */
const isNotFound = (match: { status: string }) =>
    match.status === "notFound" ||
    ("_notFound" in match && match._notFound === true);

/**
 * A URL that matches no route at all (`/nope`) never reaches `_layout`, so the root
 * shows the 404 and adds the shell itself. Partial matches (`/about/nope`) are
 * caught by `_layout`'s own `notFoundComponent`, which already sits inside the shell.
 */
function RootNotFound() {
    return (
        <>
            <Header />
            <NotFound />
            <Footer />
        </>
    );
}

function RootDocument({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <HeadContent />
            </head>
            <body>
                <Providers>{children}</Providers>
                <TanStackDevtools
                    config={{
                        position: "bottom-right",
                    }}
                    plugins={[
                        {
                            name: "Tanstack Router",
                            render: <TanStackRouterDevtoolsPanel />,
                        },
                    ]}
                />
                <Scripts />
            </body>
        </html>
    );
}

import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";

import appCss from "../styles.css?url";
import { Providers } from "#/lib/providers";
import { Footer } from "#/components/nav/Footer";
import { Header } from "#/components/nav/Header";
import { NotFound } from "#/components/page/NotFound";
import { DEFAULT_THEME_COLOR, SITE_NAME } from "#/lib/seo";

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
            // Site-wide; every route adds its own page tags through `seo()`, and the
            // deepest match wins wherever a `name`/`property` repeats.
            { property: "og:site_name", content: SITE_NAME },
            { property: "og:locale", content: "en_GB" },
            { name: "theme-color", content: DEFAULT_THEME_COLOR },
            ...(matches.some(isNotFound)
                ? [
                      { title: `Not found · ${SITE_NAME}` },
                      { name: "robots", content: "noindex" },
                  ]
                : [{ title: SITE_NAME }]),
        ],
        links: [
            {
                rel: "stylesheet",
                href: appCss,
            },
            { rel: "icon", href: "/favicon.ico", sizes: "any" },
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

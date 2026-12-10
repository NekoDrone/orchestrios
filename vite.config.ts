import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";

import yaml from "@rollup/plugin-yaml";

import { globSync, readFileSync } from "node:fs";
import { slugFromPath } from "./src/lib/utils/data";
import { SITE_URL } from "./src/lib/seo";

// Nothing links to a track page yet, so link crawling alone would not find them.
// Enumerate every track from the data directory instead — build-time only.
// Mirrors the globs in `src/lib/load.ts`, including stray (release-less) tracks.
const trackPages = globSync(["data/tracks/*/*.yaml", "data/tracks/*.yaml"]).map(
    (path) => ({ path: `/tracks/${slugFromPath(path)}` }),
);

// Same for motifs: one page per file in the data directory.
const motifPages = globSync("data/motifs/*.yaml").map((path) => ({
    path: `/motifs/${slugFromPath(path)}`,
}));

// And activities, filed by type: `data/activities/<type>/<slug>.yaml`.
const activityPages = globSync([
    "data/activities/*/*.yaml",
    "data/activities/*.yaml",
]).map((path) => ({ path: `/activities/${slugFromPath(path)}` }));

// And releases, which all live in one file. Commented-out entries start with `#`, so
// anchoring on a bare `- slug:` skips them.
const releasePages = [
    ...readFileSync("data/releases.yaml", "utf8").matchAll(/^- slug: (\S+)$/gm),
].map(([, slug]) => ({ path: `/releases/${slug}` }));

// And albums: one page per file in the data directory.
const albumPages = globSync("data/albums/*.yaml").map((path) => ({
    path: `/albums/${slugFromPath(path)}`,
}));

// Folder index routes (`_layout/tracks/index.tsx`) are discovered with a
// trailing slash (`/tracks/`), but the site serves them without one (Cloudflare
// drops it, and every link omits it). Prerender and list the slashless URL, and
// claim the slashed one so discovery doesn't add it to the sitemap as well.
const folderIndexPages = globSync("src/routes/_layout/*/index.tsx").flatMap(
    (file) => {
        const path = `/${file.split("/").at(-2)}`;
        return [
            { path },
            {
                path: `${path}/`,
                prerender: { enabled: false },
                sitemap: { exclude: true },
            },
        ];
    },
);

const config = defineConfig({
    resolve: { tsconfigPaths: true },
    plugins: [
        devtools(),
        nitro({
            preset: "cloudflare-module",
            compatibilityDate: "2026-07-25",
            // Selecting a Cloudflare preset makes Nitro run the dev server's SSR
            // inside workerd via miniflare, which breaks on CJS in the module graph
            // ("module is not defined"). Dev renders under Node instead; the
            // prerender step of `vite build` still runs against real workerd.
            devServer: { runner: "self" },
            rollupConfig: { external: [/^@sentry\//] },
        }),
        tailwindcss(),
        tanstackStart({
            // The whole site is static: all content is bundled from /data at build
            // time, so every page can be prerendered and served from the edge.
            prerender: {
                enabled: true,
                // Off until the nav's targets (/about, /tracks, /motifs, ...)
                // actually exist — crawling them today only 404s the build.
                crawlLinks: false,
                // `load.ts` throws on malformed YAML or an unresolvable slug —
                // let that break the build rather than ship a broken page.
                failOnError: true,
                autoStaticPathsDiscovery: true,
            },
            pages: [
                // Still prerendered, but it's `noindex` and thin until a query runs.
                { path: "/search", sitemap: { exclude: true } },
                ...folderIndexPages,
                ...trackPages,
                ...motifPages,
                ...activityPages,
                ...releasePages,
                ...albumPages,
            ],
            sitemap: { host: SITE_URL },
        }),
        viteReact(),
        babel({ presets: [reactCompilerPreset()] }),
        yaml(),
    ],
});

export default config;

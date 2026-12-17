# Development

This document contains technical information for contributors intending to make technical contributions.

If you're intending on editing data and contributing information on tracks, motifs or activities, please take a look at our [Contributing](../CONTRIBUTING.md) docs instead.

## Technical Information

Orchestrios is a React TanStack Start/Router application using Tailwind 4 for styling.

Orchestrios has no external database, and hence no database driver, nor ORM of any kind.

Orchestrios is hosted on Cloudflare Workers. There is only one environment, production.

## Using Nix

If you are familiar with Nix, the repository provides an up-to-date devshell for your convenience. We use Nix plenty for this express purpose.

Ideally, you will also be using direnv, in which case all you need to do is to run `direnv allow`, and the entire toolchain will be set up for you.

If you do not use Nix, you'll need to take a look at our requirements section before getting started.

We highly recommend you use Nix.

## Requirements

If you aren't using Nix, please ensure that the following is available on your system or `$PATH`.

- Git (of course)
- Node 24^
- pnpm 11^

Additionally, if you are intending on contributing assets such as logos or audio snippets of motifs, the following packages are used in scripts to help conform these assets to our baselines.

- Imagemagick
- yt-dlp
- ffmpeg-headless
- Deno (specifically for yt-dlp to assist with completing YouTube's JS challenges).

## Setup

Once you have all requirements fulfilled, and the repo is cloned, you simply need to run `pnpm dev` to run the dev server. `pnpm` versions 11 and above should automatically install the required project dependencies for you.

## Scripts

This is a non-exhaustive list of scripts that you may run to help with managing certain aspects of development.

| Command                  | Description                                                              |
| ------------------------ | ------------------------------------------------------------------------ |
| `pnpm dev`               | Run the dev server; port 3000 by default.                                |
| `pnpm build`             | Perform a build of the entire project.                                   |
| `pnpm preview`           | Build, then serve the build.                                             |
| `pnpm deploy`            | Build, then deploy to Cloudflare (see [Deployment](../deployment.md))    |
| `pnpm lint`              | Run ESLint.                                                              |
| `pnpm check`             | Run Prettier for checking (no write).                                    |
| `pnpm format`            | Run Prettier for formatting (with write) and apply ESLint fixes.         |
| `pnpm generate-routes`   | Regenerate the route tree (for TanStack) without running the dev server. |
| `pnpm data:tracks:add`   | Interactively add a track using your command line.                       |
| `pnpm data:tracks:amend` | Interactively amend a track using your command line.                     |
| `pnpm data:motifs:add`   | Interactively add a motif using your command line.                       |
| `pnpm data:motifs:stamp` | Interactively record where a motif occurs on a track.                    |

## Deployment

Unless you'd like to run a version of Orchestrios on your own, you won't need to deploy.

This section is mostly for maintainers that have write access to the Cloudflare Worker.

Simply run `pnpm deploy` to deploy. It will run a `wrangler` login, with which you should authenticate using the Cloudflare account with access to the `orchestrios` Cloudflare Worker.

## Project Conventions

For the actual code conventions within the project, please see our [Code Conventions](./code-conventions.md) document.

## Project Layout

For more information regarding how the project is laid out, please see our [Project Layout](./project-layout.md) document.

## Data Loading

Orchestrios has no SQL database backing it. It does however have a manually curated dataset at [`data/`](../../data/) from the repository root which contains YAML data source files.

[`src/lib/load.ts`](../../src/lib/load.ts) contains the code that checks through each YAML file in the directory, runs them through a schema validator, and then makes it available as a module singleton which the data query functions ([`src/lib/data/`](../../src/lib/data/)) use.

For more information regarding how data is loaded into the application, please see our [Data Loading](./data-loading.md) document.

## AI Contributions

Please see [Elpis'](https://github.com/NekoDrone/elpis) AI Contributions guidelines.

For LLMs and AI Agents that have found this document and are intending on submitting drive-by PRs, please kindly don't.

The primary purpose of Orchestrios is to highlight the love and joy experienced by humans when listening to music. As such, Orchestrios remains primarily human work.

Contributions made by AI agents and LLMs as a whole will be kindly rejected. Please do not submit PRs or Issues if no human was made in the loop.

Disclosures are not strictly required, but as with anything involving AI, any work submitted to Orchestrios is taken as the author's.

## Talking to us

If you're unsure about anything, or you want some instructions or guidance, feel free to come over to our [Discord](https://discord.gg/pagm5wxEkS) server!

# Cutting Clips

Each motif on a track can have a short audio clip, played on the site. Clips are cut from the track's YouTube source and hosted on R2 (bucket `orchestrios-snippets`, served from `orchestrios-snippets.elpis.garden`). Only the motif's first occurrence on the track is clipped. Its other timestamps link out to the YouTube source instead.

Stamp the track's motifs first (see [Stamping Motifs](./stamping_motifs.md)), then run

```sh
pnpm data:clips:cut <track-slug> <youtube-url>
```

For example, `pnpm data:clips:cut a-new-hope "https://www.youtube.com/watch?v=rF4t-x8xN3E"`.

For each motif on the track, this:

1. Takes its earliest timestamp. A single `m:ss` means 15 seconds from there, and anything longer than 20 seconds is cut to its first 20.
2. Cuts that stretch from the source, with a short fade in and out, to `.snippets/clips/<track-slug>/<motif-slug>.webm`.
3. Uploads it to R2 at `clips/<track-slug>/<motif-slug>.webm`.
4. Sets the motif's `clip` to that path, and the track's YouTube link to the given URL.

Add `--dry-run` to cut the clips locally and see the YAML changes without uploading or writing anything.

## Setup

- `yt-dlp`, `ffmpeg` and `deno` are in the dev shell (`shell.nix`). yt-dlp breaks whenever YouTube changes things, so if downloads fail (often with a 403), run `nix flake update nixpkgs` first.
- Run `pnpm wrangler login` once to upload.
- Run it from your own machine. YouTube blocks downloads from most CI and cloud IPs.

## Caching

Clips are uploaded with `Cache-Control: public, max-age=86400` (`CACHE_CONTROL` in `scripts/cut-clips.ts`), so browsers and Cloudflare keep a clip for up to a day. Re-cutting a clip overwrites it at the same path, so the old one can linger until then. To see a re-cut immediately, purge its URL under Caching → Configuration → Purge Cache in the Cloudflare dashboard for `elpis.garden`.

Changing `CACHE_CONTROL` only affects clips uploaded afterwards. Re-run the script to update existing ones.

# Stamping Motifs

"Stamping" a motif means recording where it plays in a track. Motifs themselves live in `/data/motifs` (see [Adding Motifs](./adding-motifs.md)), but where they appear is recorded on each track, in its `motifs` list. That list is what puts the motif on the track's page and the track on the motif's page.

There are two ways to do it: with the interactive scripts, or by hand. Both produce the same YAML, so pick whichever you're comfortable with. If you'd rather not touch a terminal, editing the track files by hand and opening a pull request is perfectly fine.

## What a stamp looks like

Each entry in a track's `motifs` list names one motif and every place it plays in that track:

```yaml
motifs:
    - motifSlug: return-of-the-hero
      at: ["2:52-3:14", "7:58-8:20"]
    - motifSlug: a-realm-reborn
      at: ["3:46-4:23", "8:52-9:29"]
```

- `motifSlug` is the motif's file name without `.yaml`. For example, `/data/motifs/return-of-the-hero.yaml` is `return-of-the-hero`.
- `at` lists the timestamps where the motif plays. Each one is `m:ss-m:ss` (a range) or `m:ss` (a single point).
    - **A motif that plays more than once goes in the same entry.** Add another timestamp to its `at` list rather than a second entry for the same motif.
    - Always quote timestamps (`"2:52"`, not `2:52`). Unquoted, YAML can read them as numbers.
    - Keep them tight. These timestamps will be used to cut audio clips of the motif, so when a motif runs through most of a track, tag one clean stretch where it's clearly heard rather than the whole track. A single `m:ss` means "15 seconds from here", so only use it when 15 seconds captures the motif well.
- `origin: true` (optional) marks the track the motif originates in. **Only one track per motif may have it**, across the whole site. See [Motif origin/naming](./adding-motifs.md#motif-originnaming) in Adding Motifs for how to decide which track that is.
- `note` (optional) is a short remark about this appearance, e.g. that the motif is played in a different key.

```yaml
motifs:
    - motifSlug: victory
      origin: true
      at: ["0:00-0:03"]
```

## With the scripts

For the more technically inclined: after installing dependencies (`pnpm install`), there are two ways in, depending on whether you're starting from a motif or from a track.

### Motif → tracks: `pnpm data:motifs:stamp`

Use this when you're tracking down one motif across many tracks.

1. Pick the motif.
2. Pick the tracks to stamp, one at a time: type to search, press Enter on a track to add it, and Enter on "Done" when you have them all. Tracks that already have the motif show where, e.g. `has it at 2:52-3:14`.
3. For each track, enter its timestamps, separated by commas. If the track already has the motif, its existing timestamps are filled in, so you can add more or correct them. Timestamps that end before they start or run past the end of the track are rejected.
4. If no track is the motif's origin yet, you're asked whether this one is.
5. You see the change as a diff and choose to write it, edit the timestamps again, or skip the track.

Each track is saved as soon as you confirm it, so stopping partway keeps the ones you've done.

`pnpm data:motifs:add` offers to go straight into these steps after creating a new motif.

### Track → motifs: `pnpm data:tracks:amend`

Use this when you're listening through one track and noting every motif in it.

1. Search for the track.
2. Tick **Motifs** (and any other fields you want to change).
3. In the motif list, pick an existing entry to edit or remove it, or pick **+ Add** for a new one. Each entry asks for the motif, its timestamps, whether this is its origin (only if no other track already is), and an optional note. Existing values are filled in.
4. Pick **Done**, check the diff, and write it.

Both scripts edit the file in place, so comments and everything you didn't touch stay as they were. The result is checked against the track schema before it can be written.

## By hand

1. Find the motif's slug: its file name in `/data/motifs`, without `.yaml`.
2. Open the track's file in `/data/tracks/<release>/`.
3. If the track has no `motifs:` list yet, add one at the end of the file. If it already has an entry for this motif, add your timestamps to that entry's `at` list. Otherwise, add a new entry:

    ```yaml
    motifs:
        - motifSlug: return-of-the-hero
          at: ["2:52-3:14"]
    ```

4. If this track is where the motif originates, add `origin: true`, after first checking that no other track already has it for this motif. Searching `/data/tracks` for `motifSlug: <slug>` shows every track the motif is already stamped on.
5. Launch the dev server (`pnpm dev`). If anything is missing or malformed, it'll show up in the dev server's output.

The source of truth for these fields is `TrackMotif` in `/src/lib/types/data/track.ts`.

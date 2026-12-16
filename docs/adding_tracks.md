# Adding Tracks

There are two ways to add a track: with the interactive script, or by hand. Both end up as the same YAML file, so pick whichever you're comfortable with. If you'd rather not touch a terminal, writing the file by hand and opening a pull request is perfectly fine.

## With the script

For the more technically inclined: after installing dependencies (`pnpm install`), run

```sh
pnpm data:tracks:add
```

It asks for everything a track needs, one question at a time: release, kind (track or jingle), title, soundtrack order (suggesting the next free number), duration and composers. After that, it offers a checklist of optional extras (arrangers, lyricists, performers, description, notes, activities, motifs, links). Names are picked from everyone already credited, so spellings stay consistent. It creates the file in the right release folder, checks it against the track schema, and shows you the YAML before writing anything.

To change a track that already exists, use

```sh
pnpm data:tracks:amend
```

Search for the track, tick the fields you want to change, and each one opens with its current value filled in. You'll see a diff of your changes before anything is written, and you can go back and change more, start over, or quit. Comments and anything you didn't touch are left as they were.

The script doesn't handle unreleased tracks (see "Unreleased Tracks" below). Add those by hand.

## By hand

To add a track to Parachoral, open the `/data` directory located at the project root.

Then, open the `/tracks` directory. You are now in `/data/tracks`.

Next, identify the track's release. A release is the specific game/expansion/season when the track was first heard in game. If you are attempting to add a track with no proper in-game release (not sure where these might have been from, but just in case)[^1], skip ahead to the subsection titled "Unreleased Tracks".

Once you have identified the track's release, e.g. "Regicide" from Destiny 1: The Taken King, consult the releases file (`/data/releases.yaml`). Find the corresponding release (For Regicide, it will fall under `4_the-taken-king`)[^2]. Take note of the `slug` field for that release.

Under `/data/tracks`, locate the corresponding slug and create a YAML file there with the name of the song in `kebab-case`. In "Regicide"'s case, the file should be located at `/data/tracks/4_the-taken-king/regicide.yaml`.

You may optionally copy the template YAML file located at `/docs/templates/track.yaml` to the appropriate location and name.

Fill in the required fields. The template YAML file is upkept at best-effort. For the true source of truth for the schema of a Track's YAML file, please see `/src/lib/types/data/track.ts`.

Once done, you may launch the dev server (`pnpm dev`), which will attempt to load the newly created file into the site. If there are any fields missing or incorrect in the YAML file, it will appear in the output of the dev server.

[^1]: Music of the Spheres, or MotS for short, falls under release 0 (`0_music-of-the-spheres`) as it is a prequel release to Destiny. This is in spite of the actual release of MotS being in 2018.

[^2]: While The Taken King's soundtrack is the second album, we track releases in Parachoral as in-game releases. So, since The Taken King was the third expansion in Destiny, it is chronologically the fourth release (Destiny 1 is the first release; 1 + 3 = 4).

## Descriptions, notes and track 0

`description` is a line or two, shown wherever the track is listed. For anything longer, use the optional `notes` field, which is shown only on the track's own page. It's Markdown, written as for motifs and activities: a `notes: |` block with paragraphs separated by a blank line.

`order` normally starts at 1. Use `order: 0` for a piece that belongs to a release but came before it, such as music only heard in that release's reveal trailer (e.g. "A New Beginning" is `ARR-000`).

## Jingles

Jingles are short in-game cues that aren't on any soundtrack, such as the quest accept and quest complete fanfares. They're still tracks, so they can carry motifs and `playsIn` activities like any other track.

Add one like a normal track, filed under the release where it was first heard, with two differences:

- Set `kind: jingle`.
- Leave out `order`. Jingles have no soundtrack position. They're listed after the release's numbered tracks, in alphabetical order, and their catalogue code is `<SHORTHAND>-JNG` (e.g. `ARR-JNG`).

If the same cue changes between releases, add each version as its own jingle and put the release in the title, e.g. "Quest Accept (ARR)".

```yaml
title: Quest Accept (ARR)
kind: jingle
composers: [Masayoshi Soken]
duration: "0:05"
motifs:
    - motifSlug: prelude
      at: ["0:00-0:05"]
```

Jingles aren't counted in the site's track totals or "longest/shortest track" stats, but they do count towards motif appearances.

## Unreleased Tracks

If the track you are attempting to add explicitly does not belong to an in-game release or Music of the Spheres, then simply leave it loose in the tracks directory (`/data/tracks/track-name.yaml`).

When the application loads the data in, it will automatically categorise these stray tracks into a psuedo "Unreleased" release.

The rest of the instructions will then apply, including validating by dev server.

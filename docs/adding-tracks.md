# Adding Tracks

Tracks are the central data object in Orchestrios. By reading through a given track's data file, it is possible to understand all information associated with that track.

This includes:

- Motif use
- Activity use
- Album inclusion
- In-game release

As such, the `Track` schema is the largest in Orchestrios.

To add a track, add a YAML file with the right slug to the right release path within [`data/tracks/`](../data/tracks/) (e.g. `data/tracks/1.00_vanilla/rise-of-the-white-raven.yaml`) and ensure that it conforms to the expected schema below.

## Expected Schema

```yaml
# track schema, e.g. data/tracks/1.00_vanilla/rise-of-the-white-raven.yaml
title: Title of the Track # e.g. Rise of the White Raven
kind: track # optional; `track` (default if not specified) or `jingle`, for short in-game cues
composers: [Masayoshi Soken] # at least one
arrangers: [Masayoshi Soken] # optional
lyricists: [Michael-Christopher Koji Fox, Eva Kappeller] # optional
performers: [Music Creation] # optional
description: One or two lines, shown wherever the track is listed. # optional
notes: | # optional
    First paragraph.

    Second paragraph, separated by a blank line.
order: 103 # position on the release's soundtrack; required unless kind is `jingle`
duration: "5:50" # m:ss; must always put in quotes as a string.
links: # optional
    - source: youtube # what platform, e.g. spotify, youtube
      url: https://www.youtube.com/watch?v=MgHcg_UOPCw # must be a valid URL
      note: An optional remark about the link. # optional
albums: # optional
    - albumSlug: before-meteor # must be an album's slug
      track: 103 # the track number on that album
playsIn: # optional; sort order must be current > historical
    - activitySlug: gridania # must be an activity's slug
      note: Battle # optional
motifs: # optional; sort order must be by appearance on the track
    - motifSlug: white-raven # must be a motif's slug
      origin: true # optional; unique across motifs, if motifs have two origins, the site will throw an error (on purpose)
      at: ["1:38-2:00"] # at least one timestamp, "m:ss" or "m:ss-m:ss"; musta lways put in quotes as a string
      note: Played in a different key. # optional
      clip: clips/rise-of-the-white-raven/white-raven.webm # optional; set by the clip script, don't write it by hand
```

For more details on the `motifs` list, see [Stamping Motifs](./stamping-motifs.md). For `clip`, see [Cutting Clips](./cutting-clips.md).

The source of truth for this schema is [`src/lib/types/data/track.ts`](../src/lib/types/data/track.ts).

## Release association

You will notice that the schema for the track data file does not include a reference to a release, even though a release is part of the information tagged to a track.

This is because we split tracks based on release in-game. For example, the track "Rise of the White Raven" was originally released in the 1.0 version of Final Fantasy XIV. As such, Rise of the White Raven is located at the path `data/tracks/1.00_vanilla/rise-of-the-white-raven.yaml`.

When adding new tracks, file them under the appropriate Release. A Release is either an expansion or a post-patch.

## Duplicate slugs

The slug for a track (the dash (-) separated lowercase name of the YAML file) is derived from the name of the track in English. There are plenty of instances in XIV where the English name for a given track is a duplicate of a prior track. An example of this is "Where the Heart Is", which is both a 1.0 track and an ARR track.

In such an instance, the track that comes in the earliest release keeps its original slug. The track with the duplicate name will have its release shorthand appended to its slug. For example, `where-the-heart-is` is the slug for the 1.0 track, while `where-the-heart-is-arr` is the slug for the ARR version.

To see these release shorthands, please consult [`releases.yaml`](../data/releases.yaml).

## Command Line

For the more technically inclined, we have provided scripts that will let you interactively add a track through your command line.

After installing dependencies, run

```bash
pnpm data:tracks:add
```

This will bring up an interactive script which will ask you for the required and optional fields one by one, and then write the YAML file for you.

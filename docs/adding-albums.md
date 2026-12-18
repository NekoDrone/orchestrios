# Adding Albums

Albums are a supplementary data object in Orchestrios. They act as another way to look up information for a track, in addition to being a data tag for tracks in and of themselves.

A reminder that tracks belong to Releases not Albums. A track that occurs in game, but is never released to a commercially available album is still catalogued in Orchestrios. If such a track exists, file it under the release where it first appears in the game.

To add an Album, add a YAML file with the right slug to [`data/albums/`](../data/albums/) and ensure that it conforms to the expected schema below.

## Expected Schema

```yaml
# album schema, e.g. data/albums/before-the-fall.yaml
title: "Full Title of the Album" # e.g. "Before the Fall: FINAL FANTASY XIV Original Soundtrack"
releasedAt: 2015-08-26 # must be a date, YYYY-MM-DD
links: # optional
    - source: spotify # what platform, e.g. spotify, youtube
      url: https://open.spotify.com/album/49PRWA2vUs2zT6jlq8RC4Q # must be a valid URL
      note: An optional remark about the link. # optional
```

The source of truth for this schema is [`src/lib/types/data/album.ts`](../src/lib/types/data/album.ts).

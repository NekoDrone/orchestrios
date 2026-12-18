# Adding Releases

Releases are the entry point data object in Orchestrios. In addition to being another way to look up information for a track, many data objects in Orchestrios reference a Release. Tracks must have an associated release, as must Activities.

A reminder that tracks belong to Releases not Albums. A track that occurs in game, but is never released to a commercially available album is still catalogued in Orchestrios. If such a track exists, file it under the release where it first appears in the game.

To add an album, open [`data/releases.yaml`](../data/releases.yaml). This file is a list of items that conform to the expected schema below.

## Expected Schema

```yaml
# release schema
- slug: \#_kebab-cased-slug # e.g. 2.5_before-the-fall
  name: Full Name of the Release # e.g. Before the Fall
  year: 2015 # must be a number
```

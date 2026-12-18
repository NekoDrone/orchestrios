# Adding Releases

Releases are the entry point data object in Orchestrios. In addition to being another way to look up information for a track, many data objects in Orchestrios reference a Release. Tracks must have an associated release, as must Activities.

A reminder that tracks belong to Releases not Albums. A track that occurs in game, but is never released to a commercially available album is still catalogued in Orchestrios. If such a track exists, file it under the release where it first appears in the game.

To add a release, open [`data/releases.yaml`](../data/releases.yaml). This file is a list of items that conform to the expected schema below.

## Expected Schema

```yaml
# release schema
- slug: 2.50_before-the-fall # patch number with two decimal places, an underscore, then the kebab-cased name
  name: Full Name of the Release # e.g. Before the Fall
  year: 2015 # must be a whole number
  shorthand: ARR5 # 2 to 6 characters
```

The source of truth for this schema is [`src/lib/types/data/releases.ts`](../src/lib/types/data/releases.ts).

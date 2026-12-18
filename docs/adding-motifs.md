# Adding Motifs

Motifs are a secondary data object in Orchestrios, tied to Tracks. Motifs are what most people are here for, to see where a given Motif plays in Tracks across the game's soundtrack.

To add a Motif, add a YAML file with the right slug to [`data/motifs/`](../data/motifs/) and ensure that it conforms to the expected schema below.

## Expected Schema

```yaml
# motif schema, e.g. data/motifs/uldah-i.yaml
name: Name of the Motif # e.g. Ul'dah I
aka: [Ul'dah] # optional
description: Grand opening notes, the beginning of new adventure. # keep it short, one or two lines
notes: | # optional;
    First paragraph.

    Second paragraph, separated by a blank line.
related: # optional; other motifs related to this one
    - motifSlug: uldah-ii # must be another motif's slug
      relation: Same city # short note on how the two are related
```

Note that a motif's file doesn't say which tracks it plays in. That's recorded on each track instead. See [Stamping Motifs](./stamping-motifs.md).

The source of truth for this schema is [`src/lib/types/data/motif.ts`](../src/lib/types/data/motif.ts).

## What is a Motif?

There is a general explainer on motifs on Orchestrios' [Motifs page](https://orchestrios.elpis.garden/motifs/). A more complete version is below.

A [motif](<https://en.wikipedia.org/wiki/Motif_(music)>) is any sort of musical idea or phrase (smallest structural unit possessing thematic identiy) that occur within a song that is reused across one or more songs, optionally transformed and bent to show how it is transformed by the story that the song is telling.

Motifs can be freestanding ideas on their own, just a nice little lick or set of notes that have no relation to anything else. In wider sets of compositions involving the same author, motifs can start to then represent specific ideas, particularly if the set is meant to tell a more cohesive story across multiple pieces. These are then called [leitmotifs](https://en.wikipedia.org/wiki/Leitmotif).

Oftentimes in video games, leitmotifs are extremely prevalent. For instance, the Destiny franchise's Darkness leitmotif is used in conjunction with on-screen appearances of the Darkness, often with images of ominous looming pyramid ships.

Final Fantasy as a franchise is also known for motifs and leitmotifs that not only stretch across multiple tracks in a given game, but across multiple OSTs between the entire franchise. The most famous of these is perhaps the [Prelude motif](<https://finalfantasy.fandom.com/wiki/Prelude_(theme)>).

XIV is no exception to either of these. From FF staple motifs such as Prelude, Main Theme, and Chocobo, to XIV-specific motifs such as Ishgard, Garlean Empire, Return of the Hero, and Flow, XIV has plenty of motifs and leitmotifs that get repeated, split, shifted, transposed, and retimed across the soundtrack.

Orchestrios exists primarily as a catalogue of these motifs, tagged to every single track in the game (or even out of the game because tag use trailer music too!).

## Motif origin/naming

When naming a motif, if it is a leitmotif, you should attempt to name it after what the leitmotif represents.

Do not assume that a motif's origin is the track in which it first plays in the game. This is because motifs are oftentimes teased before actually being released.

An example of this is the Ominous Prognisticks I motif. Very clearly, the first time a player would hear it is in the introductory cutscene to Heavensward, if not when you first reach Camp Cloudtop in the Sea of Clouds. However, the track itself only plays once you reach your first dungeon boss in the game.

Since the motif is most clearly heard in Ominous Prognisticks, and has the strongest association in a track, we name it Ominous Prognisticks. The "I" is because there are two motifs that originate from this track. Ominous Prognisticks II tells a similar story.

Chronology does not imply origin.

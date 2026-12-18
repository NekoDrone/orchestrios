# Adding Tracks

Tracks are the central data object in Orchestrios. By reading through a given track's data file, it is possible to understand all information associated with that track.

This includes:

- Motif use
- Activity use
- Album inclusion
- In-game release

As such, the `Track` schema is the largest in Orchestrios.

To add a track, add a YAML file with the right slug to the right release path within `data/` and ensure that it conforms to the expected schema below.

## Expected Schema

```yaml

```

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

# Data Loading

This document serves to explain how data is loaded into the application.

Simply put, `src/lib/load.ts` trawls through the target `data/` directory. Each sub-directory corresponds to a Zod schema type, which is then parsed as the loader trawls through. For example, `data/tracks/1.00_vanilla/rise-of-the-white-raven.yaml` is a Track YAML file, and thus is loaded into memory by the following code in the loader file.

```ts
const trackFiles = import.meta.glob("/data/tracks/*/*.yaml", {
    eager: true
});
```

These files are then parsed with Zod, at line 171:

```ts
export const tracksParsed = Object.entries(trackFiles)
    .map(([k, v]) => {
           const trackParse = Track.safeParse(v);
        if (!trackParse.success) {
            console.error(z.prettifyError(trackParse.error));
            throw new Error(
                `\`${k}\` was not successfully parsed. Please check that the format of the yaml file follows that of the Track schema.`
            );
        }
        // do the rest
    }

    // do the rest again
```

The only exported members of this loader file are the parsed objects containing all of the data in the application.

## Releases

In the path to the track "Rise of the White Raven" (`data/tracks/1.00_vanilla/rise-of-the-white-raven.yaml`), we can see that tracks are organised by major patch release number.

Since Rise of the White Raven first appeared in the 1.0 version of XIV, we file it under the release slug `1.00_vanilla`. The full list of releases mapped to release slugs is located at [`data/releases.yaml`](../../data/releases.yaml).

Both Tracks and Activities must have a parent release.

## Resolving Slugs

To keep things simple for contributors, the source of truth for any of a track's tags is listed directly on the track's YAML file itself, referenced by slugs.

Slugs are unique within each domain in Orchestrios, and there are checkers to prevent duplicate slugs within the same kind of data. (E.g. `return-of-the-hero` is a slug used in both motif and in track, but never twice in each kind).

So, say you want to see what activities Rise of the White Raven plays in, you just need to look at the track's YAML file, find the `playsIn` key, get the activity slugs, and find those activities.

Performing the reverse is rather involved, but overall relies on looping through the list of loaded tracks and filtering for the activity's slug. If you want to see how it's done, please see `src/lib/data/get-activity-sections.ts`.

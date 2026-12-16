# Adding Activities

Activities act as another way to look up a given track. Curious about what track plays in the last stand when fighting Taniks in Deep Stone Crypt? We've got you covered.

To add an activity to Parachoral, open the `/data` directory located at the project root.

Then, open the `/activities` directory. You are now in `/data/activities`. This directory is organised as a collection of activities by type. Each activity type will be separated and initially sorted in alphabetical order on the `/activities` route in the application.

Each activity has a type which must be sorted. Any loose activities in this directory (`/data/activities/*.yaml`) will cause validation to fail. If you are unable to sort an activity into its specified type (for some reason), you may fall back to using `/data/activities/other/*.yaml` (with `type: other`; the directory must match the type).

You may optionally copy the template YAML file located at `/docs/templates/activity.yaml` to the appropriate location and name.

Fill in the required fields. The template YAML file is upkept at best-effort. For the true source of truth for the schema of a Track's YAML file, please see `/src/lib/types/data/activity.ts`.

`flavorText` is the game's own text for the activity (e.g. its Duty Finder blurb), quoted as-is. `description` is a line or two of our own, shown wherever the activity is listed. For anything longer (what the music does across the duty, which tracks are reused from where), use the optional `notes` field, which is shown only on the activity's own page. It's Markdown, so `*emphasis*`, `[links](https://…)` and lists work, and bare URLs become links. Separate paragraphs with a blank line:

```yaml
description: The first dungeon for Limsa Lominsa adventurers.
notes: |
    First paragraph.

    Second paragraph.
```

If the activity sits inside another one (e.g. a sanctuary within a wider zone), set the optional `parentActivitySlug` to the parent's slug: its file name without `.yaml`. The two may be of different types; a sanctuary is a `city` whose parent is a `zone`. The activity's page links up to its parent, and the parent's page lists it among the activities it includes. Nesting can go as deep as needed, but every parent must exist and a chain of parents must never loop back on itself; validation fails otherwise.

```yaml
name: Some Sanctuary
type: city
releaseSlug: 6.0_endwalker
parentActivitySlug: some-wider-zone
```

Once done, you may launch the dev server (`pnpm dev`), which will attempt to load the newly created file into the site. If there are any fields missing or incorrect in the YAML file, it will appear in the output of the dev server.

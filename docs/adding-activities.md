# Adding Activities

Activities are a supplementary data object in Orchestrios. They act as another way to look up information for a track, in addition to being a data tag for tracks in and of themselves.

To add an Activity, add a YAML file with the right slug to the folder for its type within [`data/activities/`](../data/activities/) (e.g. `data/activities/dungeon/sastasha.yaml`) and ensure that it conforms to the expected schema below.

## Expected Schema

```yaml
# activity schema, e.g. data/activities/zone/coerthas-western-highlands.yaml
name: Name of the Activity # e.g. Coerthas Western Highlands
type: zone # must match the folder the file is in; see the list of types below
releaseSlug: 1.00_vanilla # the release the activity first appeared in, from releases.yaml
parentActivitySlug: coerthas # optional; see "Nesting Activities" below
flavorText: The game's own text for the activity. # optional; quote from game where possible
description: A region of Coerthas. # optional; keep it short, one or two lines
notes: | # optional; longer Markdown prose
    First paragraph.

    Second paragraph, separated by a blank line.
```

`type` must be one of the following. The order here is the order of the sections on the activities page.

| Type              | Used for                                                                 |
| ----------------- | ------------------------------------------------------------------------ |
| `city`            | City-states and sanctuaries (e.g. Gridania, Idyllshire)                  |
| `zone`            | Field areas, housing                                                     |
| `area`            | A place that is neither a zone nor a city, e.g. a landmark within a city |
| `dungeon`         |                                                                          |
| `trial`           |                                                                          |
| `raid`            | 8-man raids; normal and savage share music                               |
| `alliance-raid`   |                                                                          |
| `ultimate`        |                                                                          |
| `deep-dungeon`    |                                                                          |
| `field-operation` | Eureka, Bozja, Occult Crescent                                           |
| `solo-duty`       | Instanced MSQ/quest battles                                              |
| `pvp`             |                                                                          |
| `gold-saucer`     |                                                                          |
| `cinematic`       |                                                                          |
| `menu`            |                                                                          |
| `system`          | UI and gameplay cues: quest accept/complete, level up, duty complete     |
| `other`           |                                                                          |

The source of truth for this schema is [`src/lib/types/data/activity.ts`](../src/lib/types/data/activity.ts).

## Nesting Activities

Activities may be nested (given a parent activity). This is to facilitate linking of activites to specific zones. For instance, the Adder's Nest area in New Gridania plays a track that differs from the city's day/night theme, overriding it regardless of time of day. As such, the Adder's Nest activity is a child activity with the Gridania activity as its parent.

Similarly, settlements in various zones in XIV play differing tracks depending on settlement. Sanctuaries (settlements with an aetheryte) in particular are a good example. In these cases, tag the track to the specific settlement area activity, and have the activity's parent be the wider zone activity.

Nested activities are controlled by the `parentActivitySlug` key in the activity's YAML file. This must resolve to a valid activity slug, otherwise builds will fail.

There is no limit to the nesting depth for activities.

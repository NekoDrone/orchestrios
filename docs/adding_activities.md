# Adding Activities

Activities are a supplementary data object in Orchestrios. They act as another way to look up information for a track, in addition to being a data tag for tracks in and of themselves.

To add an Activity, add a YAML file with the right slug to [`data/activities/`](../data/activities/) and ensure that it conforms to the expected schema below.

## Expected Schema

```yaml

```

## Nesting Activities

Activities may be nested (given a parent activity). This is to facilitate linking of activites to specific zones. For instance, the Adder's Nest area in New Gridania plays a track that differs from the city's day/night theme, overriding it regardless of time of day. As such, the Adder's Nest activity is a child activity with the Gridania activity as its parent.

Similarly, settlements in various zones in XIV play differing tracks depending on settlement. Sanctuaries (settlements with an aetheryte) in particular are a good example. In these cases, tag the track to the specific settlement area activity, and have the activity's parent be the wider zone activity.

Nested activities are controlled by the `parentActivitySlug` key in the activity's YAML file. This must resolve to a valid activity slug, otherwise builds will fail.

There is no limit to the nesting depth for activities.

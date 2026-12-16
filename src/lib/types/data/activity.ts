import { z } from "zod";

export const Activity = z.object({
    name: z.string(),
    // The order here is the order of the sections on the activities page.
    type: z.enum([
        "city", // city-states and sanctuaries (e.g. Gridania, Idyllshire)
        "zone", // field areas, housing
        "area", // a place that is neither a zone nor a city, e.g. a landmark within a city
        "dungeon",
        "trial",
        "raid", // 8-man; normal and savage share music
        "alliance-raid",
        "ultimate",
        "deep-dungeon",
        "field-operation", // Eureka, Bozja, Occult Crescent
        "solo-duty", // instanced MSQ/quest battles
        "pvp",
        "gold-saucer",
        "cinematic",
        "menu",
        "system", // UI and gameplay cues: quest accept/complete, level up, duty complete
        "other"
    ]),
    /** The game's own text for the activity, quoted as-is. */
    flavorText: z.string().optional(),
    /** One or two lines, shown wherever the activity is listed. */
    description: z.string().optional(),
    /**
     * Longer prose about the activity, in Markdown, shown only on its own page. Write it
     * as a YAML block scalar (`notes: |`) and separate paragraphs with a blank line.
     */
    notes: z.string().optional(),
    releaseSlug: z.string(),
    parentActivitySlug: z.string().optional()
});

export type Activity = z.infer<typeof Activity>;

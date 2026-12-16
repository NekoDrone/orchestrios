import { z } from "zod";

export const Motif = z.object({
    name: z.string(),
    aka: z.array(z.string()).default([]),
    /** One or two lines, shown wherever the motif is listed. */
    description: z.string(),
    /**
     * Longer prose about the motif, in Markdown, shown only on its own page. Write it
     * as a YAML block scalar (`notes: |`) and separate paragraphs with a blank line.
     */
    notes: z.string().optional(),
    related: z
        .array(z.object({ motifSlug: z.string(), relation: z.string() }))
        .default([])
});

export type Motif = z.infer<typeof Motif>;

import { z } from "zod";

export const Motif = z.object({
    name: z.string(),
    aka: z.array(z.string()).default([]),
    /** One or two lines, shown wherever the motif is listed. */
    description: z.string(),
    /**
     * Longer prose about the motif, shown only on its own page. Paragraphs are separated
     * by a blank line, so write it as a YAML block scalar (`notes: |`).
     */
    notes: z.string().optional(),
    related: z
        .array(z.object({ motifSlug: z.string(), relation: z.string() }))
        .default([])
});

export type Motif = z.infer<typeof Motif>;

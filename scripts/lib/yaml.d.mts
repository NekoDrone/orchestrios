// Types for `yaml.mjs`, so the `.ts` scripts can import it.

export interface TrackYamlInput {
    title: string;
    kind?: "track" | "jingle";
    composers: Array<string>;
    arrangers?: Array<string>;
    lyricists?: Array<string>;
    performers?: Array<string>;
    description?: string;
    notes?: string;
    order?: number;
    duration?: string;
    links?: Array<{ source: string; url: string; note?: string }>;
    albums?: Array<{ albumSlug: string; track: number }>;
    playsIn?: Array<{ activitySlug: string; note?: string }>;
    motifs?: Array<{
        motifSlug: string;
        origin?: boolean;
        at: Array<string>;
        note?: string;
        clip?: string;
    }>;
}

export declare const trackToYaml: (
    track: TrackYamlInput,
    options?: { banner?: string | Array<string> }
) => string;

export interface MotifYamlInput {
    name: string;
    aka?: Array<string>;
    description?: string;
    notes?: string;
}

export declare const motifToYaml: (motif: MotifYamlInput) => string;

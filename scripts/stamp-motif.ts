/// <reference types="node" />
/**
 * Tag one motif onto several tracks: pick the motif, pick the tracks, then
 * give each track its timestamps. The flow itself lives in `lib/stamp.ts`,
 * shared with `data:motifs:add`.
 *
 * Usage: pnpm data:motifs:stamp
 */

import { intro, outro } from "@clack/prompts";
import { loadMotifs } from "./lib/data.ts";
import { askSlug } from "./lib/prompt.ts";
import { stampMotifInto } from "./lib/stamp.ts";

intro("Stamp a motif onto tracks");

const motifSlug = await askSlug("Which motif?", loadMotifs());

outro(await stampMotifInto(motifSlug));

/// <reference types="node" />
/**
 * Add one motif to `/data/motifs/<slug>.yaml` by answering prompts. This only
 * creates the motif itself — tagging where it plays happens on the tracks.
 *
 * `description` is required by the schema in `/src/lib/types/data/motif.ts`,
 * so leaving it blank writes `description: ""` to fill in later.
 *
 * Afterwards it offers to stamp the new motif onto tracks straight away,
 * using the same flow as `data:motifs:stamp` (see `lib/stamp.ts`).
 *
 * Usage: pnpm data:motifs:add
 */

import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { confirm, intro, log, note, outro, text } from "@clack/prompts";
import { Motif } from "#/lib/types/data/motif";
import { z } from "zod";
import { dataDir, loadMotifs, rel } from "./lib/data.ts";
import { ask, optionalProse, optionalText } from "./lib/prompt.ts";
import { kebab } from "./lib/slug.mjs";
import { stampMotifInto } from "./lib/stamp.ts";
import type { MotifYamlInput } from "./lib/yaml.mjs";
import { motifToYaml } from "./lib/yaml.mjs";

const motifs = loadMotifs();

intro("Add a motif");

const name = (
    await ask(
        text({
            message: "Name",
            validate: (raw) => {
                const value = raw?.trim();
                if (!value) return "A name is required.";
                const slug = kebab(value);
                if (!slug) return "That name doesn't make a usable file name.";
                const clash = motifs.find((m) => m.slug === slug);
                if (clash)
                    return `data/motifs/${slug}.yaml already exists ("${clash.name}").`;
                return undefined;
            }
        })
    )
).trim();

// The same motif often goes by another name — catch it being added twice by
// checking every name given here against every existing name and aka.
const namesOf = (m: (typeof motifs)[number]) => [
    m.name,
    ...(m.hint?.replace(/^aka /, "").split(", ") ?? [])
];
const warnIfKnown = (given: string) => {
    const needle = given.toLowerCase();
    const known = motifs.find((m) =>
        namesOf(m).some((n) => n.toLowerCase() === needle)
    );
    if (known) {
        log.warn(
            `"${given}" is already ${
                known.name === given ? "a motif" : `a name for "${known.name}"`
            } (${known.slug}) — is this the same motif?`
        );
    }
};
warnIfKnown(name);

const akaRaw = await optionalText(
    "Also known as",
    "Comma-separated, or blank to skip"
);
// Keyed by lowercase so "Thing" and "thing" count once (the first spelling
// wins), and the motif's own name is dropped if repeated here.
const aka: Array<string> = [];
const seen = new Set([name.toLowerCase()]);
for (const given of (akaRaw ?? "").split(",").map((s) => s.trim())) {
    if (!given || seen.has(given.toLowerCase())) continue;
    seen.add(given.toLowerCase());
    aka.push(given);
}
aka.forEach(warnIfKnown);

const description =
    (await optionalText(
        "Description",
        "A line or two — blank leaves it empty"
    )) ?? "";

const notes = await optionalProse("Notes");

const motif: MotifYamlInput = { name, aka, description, notes };

// --- check, preview, write ---------------------------------------------------

const yaml = motifToYaml(motif);

const check = Motif.safeParse(motif);
if (!check.success) {
    note(yaml, "Generated YAML");
    log.error(z.prettifyError(check.error));
    outro("Not written — the motif doesn't match the schema.");
    process.exit(1);
}

const target = join(dataDir, "motifs", `${kebab(name)}.yaml`);
note(yaml.trimEnd(), rel(target));

if (!(await ask(confirm({ message: "Write it?" })))) {
    outro("Nothing was written.");
    process.exit(0);
}

if (existsSync(target)) {
    log.error(`${rel(target)} appeared in the meantime — not overwriting it.`);
    process.exit(1);
}

writeFileSync(target, yaml);
log.success(`Wrote ${rel(target)}`);

const stampNow = await ask(
    confirm({
        message: `Stamp ${name} onto tracks now?`,
        initialValue: true
    })
);

outro(stampNow ? await stampMotifInto(kebab(name)) : "Done.");

import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { motifSummaries } from "#/lib/data/get-motif-summaries";
import { trackCode } from "#/lib/search/songbook";
import { Route } from "#/routes/_layout/motifs/$motifSlug";
import { Link } from "@tanstack/react-router";

/** Motifs this one is noted as related to, each with how they relate. */
export const MotifRelated = () => {
    const { motif } = Route.useLoaderData();
    const related = motif.related.flatMap(({ motifSlug, relation }) => {
        const summary = motifSummaries.find((s) => s.motif.slug === motifSlug);
        return summary ? [{ relation, summary }] : [];
    });

    return (
        <section className="pt-20 pb-8" aria-label="Related motifs">
            <SectionHead label="Related motifs" num={3} />
            {related.length === 0 ? (
                <SubmitChangeCallout prompt="Know of one?">
                    No related motifs have been noted for {motif.name}.
                </SubmitChangeCallout>
            ) : (
                <ul className="list-none m-0 p-0 border-t border-text/13">
                    {related.map(
                        ({ relation, summary: { motif: r, origin } }) => (
                            <li
                                key={r.slug}
                                className="grid gap-x-10 gap-y-2 border-b border-text/13 py-6 md:grid-cols-[160px_1fr]"
                            >
                                <span className="pt-2 font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
                                    {relation}
                                </span>
                                <div className="flex flex-col gap-1 min-w-0">
                                    <div className="flex flex-wrap items-baseline gap-x-3">
                                        <Link
                                            to="/motifs/$motifSlug"
                                            params={{ motifSlug: r.slug }}
                                            className="font-serif text-[24px] leading-tight hover:text-accent transition-colors"
                                        >
                                            {r.name}
                                        </Link>
                                        {r.aka.length > 0 && (
                                            <span className="font-serif italic text-[15px] text-subtext-0">
                                                {r.aka.join(", ")}
                                            </span>
                                        )}
                                    </div>
                                    {origin && (
                                        <span className="font-mono text-[11px] tracking-[0.08em] text-subtext-0">
                                            {trackCode(
                                                origin.track.release,
                                                origin.track.order
                                            )}{" "}
                                            · {origin.track.title}
                                        </span>
                                    )}
                                    <p className="m-0 mt-1 max-w-[60ch] text-[16px] text-subtext-1">
                                        {r.description}
                                    </p>
                                </div>
                            </li>
                        )
                    )}
                </ul>
            )}
        </section>
    );
};

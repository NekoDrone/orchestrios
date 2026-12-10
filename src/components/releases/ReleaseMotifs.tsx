import { SectionHead } from "#/components/misc/SectionHead";
import { SubmitChangeCallout } from "#/components/misc/SubmitChangeCallout";
import { MOTIF_ROW_GRID, MotifRow } from "#/components/motifs/MotifRow";
import { Route } from "#/routes/_layout/releases/$releaseSlug";

/** The motifs whose source track came out in this release. */
export const ReleaseMotifs = () => {
    const { release, sources } = Route.useLoaderData();

    return (
        <section className="pt-20" aria-label="Motif origins">
            <SectionHead label="Motif origins" num={2} />
            {sources.length === 0 ? (
                <SubmitChangeCallout prompt="Know of one?">
                    No motif is first heard in {release.name}.
                </SubmitChangeCallout>
            ) : (
                <>
                    <div
                        className={
                            MOTIF_ROW_GRID +
                            " text-[10px] tracking-[0.28em] uppercase pb-[12px] border-b border-text/13 font-mono text-subtext-0 items-baseline"
                        }
                        aria-hidden="true"
                    >
                        <span className="pl-[20px]">Motif</span>
                        <span>Source</span>
                        <span>Version</span>
                        <span className="text-right">Tracks</span>
                        <span />
                    </div>
                    <ul className="divide-y divide-overlay-0 list-none m-0 p-0">
                        {sources.map((s) => (
                            <MotifRow key={s.motif.slug} summary={s} />
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
};

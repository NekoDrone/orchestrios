import { groupCredits, joinAmpersand } from "#/lib/utils/credits";
import { Route } from "#/routes/_layout/rework/track/$trackSlug";
import { Fragment } from "react";

/** The credits line under a track's title, one group per distinct set of roles. */
export const TrackCredits = () => {
    const track = Route.useLoaderData();
    const groups = groupCredits(track);

    return (
        <p className="mt-3 flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-center text-[16px] font-light tracking-wide">
            {groups.map(({ label, people }, i) => (
                <Fragment key={label}>
                    {i > 0 && (
                        <span aria-hidden="true" className="text-subtext-0">
                            ·
                        </span>
                    )}
                    <span>
                        <span className="text-subtext-0">{label}</span>{" "}
                        <span className="italic text-subtext-1">
                            {joinAmpersand(people)}
                        </span>
                    </span>
                </Fragment>
            ))}
        </p>
    );
};

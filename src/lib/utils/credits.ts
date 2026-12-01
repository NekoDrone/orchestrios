export type TrackCredits = {
    composers: Array<string>;
    arrangers: Array<string>;
    lyricists: Array<string>;
    performers: Array<string>;
};

/** One line of a track's credits: everyone who holds exactly the same roles. */
export type CreditGroup = { label: string; people: Array<string> };

const ROLES = [
    { key: "composers", verb: "composed" },
    { key: "arrangers", verb: "arranged" },
    { key: "lyricists", verb: "written" },
    { key: "performers", verb: "performed" },
] as const;

const LYRICISTS = ROLES.findIndex(({ key }) => key === "lyricists");

/** `[a]` → `a`, `[a, b]` → `a & b`, `[a, b, c]` → `a, b & c`. */
export const joinAmpersand = (items: ReadonlyArray<string>): string =>
    items.length <= 1
        ? (items[0] ?? "")
        : `${items.slice(0, -1).join(", ")} & ${items[items.length - 1]}`;

/**
 * Groups a track's credits by person, so someone credited with several roles is named
 * once ("Composed & arranged by Masayoshi Soken") and people sharing the same roles share
 * a line. Groups come out in role order (composer, arranger, lyricist, performer), names
 * in the order they're listed in the data.
 */
export const groupCredits = (credits: TrackCredits): Array<CreditGroup> => {
    // person → indices into ROLES, ascending, since ROLES is walked in order.
    const rolesByPerson = new Map<string, Array<number>>();
    ROLES.forEach(({ key }, roleIndex) => {
        for (const person of credits[key]) {
            const roles = rolesByPerson.get(person) ?? [];
            if (!roles.includes(roleIndex)) roles.push(roleIndex);
            rolesByPerson.set(person, roles);
        }
    });

    // Map keeps first-insertion order, and people were inserted in role order.
    const peopleByRoles = new Map<string, Array<string>>();
    for (const [person, roles] of rolesByPerson) {
        const key = roles.join(",");
        peopleByRoles.set(key, [...(peopleByRoles.get(key) ?? []), person]);
    }

    return [...peopleByRoles].map(([key, people]) => {
        const roles = key.split(",").map(Number);
        return { label: creditLabel(roles), people };
    });
};

const creditLabel = (roles: Array<number>): string => {
    // "Written by" alone reads as songwriting in general; spell out lyrics.
    if (roles.length === 1 && roles[0] === LYRICISTS) return "Lyrics by";
    const verbs = joinAmpersand(roles.map((i) => ROLES[i].verb));
    return `${verbs.charAt(0).toUpperCase()}${verbs.slice(1)} by`;
};

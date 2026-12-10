export type TrackCredits = {
    composers: Array<string>;
    arrangers: Array<string>;
    lyricists: Array<string>;
    performers: Array<string>;
};

export type CreditGroup = { label: string; people: Array<string> };

const ROLES = [
    { key: "composers", verb: "composed" },
    { key: "arrangers", verb: "arranged" },
    { key: "lyricists", verb: "written" },
    { key: "performers", verb: "performed" }
] as const;

const LYRICISTS = ROLES.findIndex(({ key }) => key === "lyricists");

/** `[a]` → `a`, `[a, b]` → `a & b`, `[a, b, c]` → `a, b & c`. */
export const joinAmpersand = (items: ReadonlyArray<string>): string =>
    items.length <= 1
        ? (items[0] ?? "")
        : `${items.slice(0, -1).join(", ")} & ${items[items.length - 1]}`;

export const groupCredits = (credits: TrackCredits): Array<CreditGroup> => {
    const rolesByPerson = new Map<string, Array<number>>();
    ROLES.forEach(({ key }, roleIndex) => {
        for (const person of credits[key]) {
            const roles = rolesByPerson.get(person) ?? [];
            if (!roles.includes(roleIndex)) roles.push(roleIndex);
            rolesByPerson.set(person, roles);
        }
    });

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
    if (roles.length === 1 && roles[0] === LYRICISTS) return "Lyrics by";
    const verbs = joinAmpersand(roles.map((i) => ROLES[i].verb));
    return `${verbs.charAt(0).toUpperCase()}${verbs.slice(1)} by`;
};

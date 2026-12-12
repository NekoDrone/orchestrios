import { seo } from "#/lib/seo";
import { RuleMark } from "#/components/misc/RuleMark";
import { SectionHead } from "#/components/misc/SectionHead";
import { TextLink } from "#/components/misc/TextLink";
import { PageWrapper } from "#/components/page/PageWrapper";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

export const Route = createFileRoute("/_layout/about")({
    head: () =>
        seo({
            title: "About",
            description:
                "Who made Orchestrios, the people and sources it builds on, and how to contribute corrections to the Final Fantasy XIV songbook.",
            path: "/about"
        }),
    component: RouteComponent
});

const LINKS = {
    parachoral: "https://parachoral.fm/",
    songbook: "https://eorzeasongbook.com/",
    compendium:
        "https://docs.google.com/spreadsheets/d/1OhgnhVCPrLDYxmtE1gvo6Opg4qbNRTe-hBwkxrB2dXs",
    ffxiv: "https://www.finalfantasyxiv.com/",
    twitter: "https://x.com/the_goldweaver",
    repo: "https://github.com/NekoDrone/orchestrios",
    issues: "https://github.com/NekoDrone/orchestrios/issues",
    pulls: "https://github.com/NekoDrone/orchestrios/pulls",
    discord: "https://discord.gg/pagm5wxEkS",
    tanstackRouter: "https://tanstack.com/router",
    react: "https://react.dev/",
    cloudflare: "https://www.cloudflare.com/",
    workers: "https://workers.cloudflare.com/"
} as const;

const THANKS: Array<{ name: string; body: ReactNode }> = [
    {
        name: "Esby",
        body: (
            <>
                Author of the original{" "}
                <TextLink href={LINKS.songbook}>Eorzea Songbook</TextLink>.
            </>
        )
    },
    {
        name: "Rides1283man",
        body: (
            <>
                For their{" "}
                <TextLink href={LINKS.compendium}>Compendium</TextLink>, and to
                every motif hunter who has helped catalogue and connect the
                many, many dots of XIV's music.
            </>
        )
    },
    {
        name: "Our contributors",
        body: (
            <>
                Each and every contributor to the project, whether of code or of
                information. Without you, this project would have taken that
                much longer to get going.
            </>
        )
    },
    {
        name: "Square Enix",
        body: (
            <>
                For their incredible work on the critically acclaimed MMORPG{" "}
                <TextLink href={LINKS.ffxiv}>Final Fantasy XIV</TextLink>, with
                an expanded free trial in which you can play through the
                entirety of A Realm Reborn, Heavensward, Stormblood, and the
                award-winning Shadowbringers expansion up to level 80 with no
                restrictions on playtime.
            </>
        )
    },
    {
        name: "Naoki Yoshida & Creative Studio III",
        body: <>For creating the best game in the world.</>
    },
    {
        name: "The XIV music team",
        body: (
            <>
                Masayoshi Soken, Nobuo Uematsu, Michael-Christopher Koji Fox,
                and everyone else on the team, for bringing to life what is
                undoubtedly the best music in any MMORPG ever conceived. I look
                forward to hearing what's coming up next.
            </>
        )
    }
];

function RouteComponent() {
    return (
        <PageWrapper variant="half">
            <section className="pt-8 max-w-[1080px]">
                <p className="font-light font-sans text-accent uppercase tracking-[0.42em] text-[11px] m-0">
                    Credits
                </p>
                <h1 className="font-medium text-[42px] tracking-wide">About</h1>
                <p className="text-[18px] leading-relaxed text-subtext-1 max-w-2xl">
                    Orchestrios is a fork of{" "}
                    <TextLink href={LINKS.parachoral}>Parachoral</TextLink>,
                    which is itself inspired by the{" "}
                    <TextLink href={LINKS.songbook}>Eorzea Songbook</TextLink>.
                    It aims to be a more up-to-date (the Songbook stops at patch
                    6.4) and more comprehensive (hopefully!) resource for all of
                    the music in Final Fantasy XIV.
                </p>
            </section>

            <section className="pt-16" aria-label="Behind the pages">
                <SectionHead label="Behind the pages" num={2} />
                <Prose>
                    <p>
                        This site was built with love, care, and dedication by{" "}
                        <TextLink href={LINKS.twitter}>Serenity</TextLink>. For
                        extended technical details, see the{" "}
                        <TextLink href={LINKS.repo}>GitHub repository</TextLink>
                        .
                    </p>
                    <p>
                        Orchestrios is a{" "}
                        <TextLink href={LINKS.tanstackRouter}>
                            TanStack Router
                        </TextLink>{" "}
                        <TextLink href={LINKS.react}>React</TextLink>{" "}
                        application running on{" "}
                        <TextLink href={LINKS.cloudflare}>Cloudflare</TextLink>{" "}
                        <TextLink href={LINKS.workers}>Workers</TextLink>.
                    </p>
                    <p>
                        Orchestrios has no database, and all information
                        regarding tracks, activity, motif, release, and album
                        are manually curated, and are version tracked as part of
                        the GitHub repository.
                    </p>
                </Prose>
            </section>

            <section className="pt-16" aria-label="With thanks">
                <SectionHead label="With thanks" num={1} />
                <p className="text-[18px] leading-relaxed text-subtext-1 max-w-2xl">
                    Orchestrios could not exist without the following people,
                    all of whom I thank deeply for their contributions and
                    inspiration.
                </p>
                <ul className="mt-8 border-t border-text/13">
                    {THANKS.map(({ name, body }) => (
                        <li
                            key={name}
                            className="grid gap-x-10 gap-y-2 border-b border-text/13 py-6 md:grid-cols-[260px_1fr]"
                        >
                            <span className="font-serif text-2xl leading-tight text-text">
                                {name}
                            </span>
                            <p className="m-0 max-w-2xl text-[16px] leading-relaxed text-subtext-1">
                                {body}
                            </p>
                        </li>
                    ))}
                </ul>
            </section>
            <section className="pt-16" aria-label="Contributing">
                <SectionHead label="Contributing" num={3} />
                <Prose>
                    <p>
                        The data behind Orchestrios is built from a combination
                        of Rides1283man's Compendium, the original Eorzea
                        Songbook, and my own listening and tagging.
                    </p>
                    <p>
                        If you'd like to contribute song data or connections of
                        any kind, feel free to open a{" "}
                        <TextLink href={LINKS.issues}>GitHub issue</TextLink> or{" "}
                        <TextLink href={LINKS.pulls}>pull request</TextLink>.
                        Alternatively, come find us on{" "}
                        <TextLink href={LINKS.discord}>Discord</TextLink>!
                    </p>
                </Prose>
            </section>
            <section className="pt-16" aria-label="AI usage disclosure">
                <SectionHead label="AI usage disclosure" num={4} />
                <Prose>
                    <p>
                        No AI was used in the ideation, design, or deployment of
                        this project.
                    </p>
                    <p>
                        Orchestrios is a TanStack Start and Router application
                        running on Cloudflare Workers. These tools, along with
                        countless other dependencies in the chain, involve the
                        use of Large Language Models (LLMs) to write, produce,
                        review, verify, and inspect code.
                    </p>
                    <p>
                        LLMs were involved in the creation of the data tagging
                        scripts in order to create a smoother and easier
                        experience tagging the over 1,000 tracks with their
                        respective motifs, locations, and other marginalia. This
                        involves listening to the soundtrack in its entirety,
                        and noting down, by hand, which motif plays in given
                        tracks, when, and where the track itself plays within
                        the game.
                    </p>
                    <p>Otherwise, Orchestrios remains fully human work.</p>
                </Prose>
            </section>
            <section className="pt-16 pb-28" aria-label="Notice">
                <SectionHead label="Notice" num={5} />
                <Prose>
                    <p>
                        Orchestrios is a fan site for the massively multiplayer
                        online role-playing game Final Fantasy XIV, and has no
                        affiliation with Square Enix, Creative Studio III, or
                        any other legal entity associated with Final Fantasy.
                    </p>
                    <p>
                        Orchestrios hosts no full recordings of any copyrighted
                        music or audio. Cut audio snippets are taken from
                        YouTube, and links and embeds out to official sources
                        are provided wherever possible.
                    </p>
                </Prose>
                <div className="mt-8">
                    <RuleMark width={420} className="mx-auto" />
                </div>
                <p className="mt-6 text-center font-sans text-[11px] font-light uppercase tracking-[0.42em] indent-[0.42em] text-subtext-0">
                    All rights reserved
                </p>
            </section>
        </PageWrapper>
    );
}

const Prose = ({ children }: { children: ReactNode }) => {
    return (
        <div className="max-w-2xl space-y-5 text-[18px] leading-relaxed text-subtext-1">
            {children}
        </div>
    );
};

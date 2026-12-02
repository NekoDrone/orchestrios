import { ArcEmblem } from "#/components/misc/ArcEmblem";
import { Diamond } from "#/components/misc/Diamond";
import { TextLink } from "#/components/misc/TextLink";
import { PageWrapper } from "#/components/page/PageWrapper";
import { Link, useLocation } from "@tanstack/react-router";

const searchTermFromPath = (pathname: string) => {
    const segment = pathname.split("/").filter(Boolean).at(-1);
    if (!segment) return undefined;

    let decoded = segment;
    try {
        decoded = decodeURIComponent(segment);
    } catch {
        // A malformed escape: search for the segment as it was typed.
    }

    const words = decoded.replace(/[-_+.]+/g, " ").trim();
    return words === "" ? undefined : words;
};

export function NotFound() {
    const { pathname } = useLocation();
    const term = searchTermFromPath(pathname);

    return (
        <PageWrapper variant="half">
            <section className="pt-16 pb-28">
                <p className="m-0 inline-flex items-center gap-4 font-sans font-light text-[11px] uppercase tracking-[0.42em] text-accent">
                    404
                    <Diamond size={5} />
                    Not found
                </p>

                <h1 className="mt-5 font-serif font-normal text-[42px] tracking-wide">
                    Lost in the Aetherial Sea...
                </h1>

                <p className="text-[18px] text-subtext-1 max-w-xl">
                    Did you get swept up when trying to visit Hydaelyn? We don't
                    have anything listed at{" "}
                    <code className="font-mono text-[15px] text-text/80 break-all">
                        {pathname}
                    </code>
                    . It might have moved, or you just went down the wrong path.
                </p>

                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-3 border border-accent/60 px-5 py-3 font-sans text-[11px] uppercase tracking-[0.24em] text-accent transition-colors duration-200 ease-[ease] hover:border-accent hover:bg-accent/10 focus-visible:border-accent focus-visible:bg-accent/10"
                    >
                        <Diamond size={5} />
                        Cast Return
                    </Link>

                    {term && (
                        <p className="m-0 text-[16px] text-text/60">
                            or search for{" "}
                            <TextLink to="/search" search={{ q: term }}>
                                “{term}”
                            </TextLink>
                        </p>
                    )}
                </div>

                <p className="mt-3 text-sm italic text-subtext-0">
                    Did you know that you can cast Return while in a dungeon?
                    Try it!
                </p>

                <div className="mt-20">
                    <ArcEmblem />
                    <p className="mt-6 text-center font-serif text-[22px] italic tracking-wide text-info/80">
                        Hear... Feel... Think...
                    </p>
                </div>
            </section>
        </PageWrapper>
    );
}

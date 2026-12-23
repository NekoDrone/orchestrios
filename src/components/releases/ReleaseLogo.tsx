import { Link } from "@tanstack/react-router";

export function ReleaseLogo({
    logo
}: {
    logo: { src: string; name: string; slug: string };
}) {
    return (
        <div className="flex-1 flex items-center justify-center">
            <Link
                to="/releases/$releaseSlug"
                params={{ releaseSlug: logo.slug }}
                className="block w-full opacity-90 hover:opacity-100 focus-visible:opacity-100 transition-opacity"
            >
                <img
                    src={logo.src}
                    alt={`${logo.name} logo`}
                    width={740}
                    height={490}
                    className="block w-full h-auto"
                />
            </Link>
        </div>
    );
}

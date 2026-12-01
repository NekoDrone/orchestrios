export const ArcRule = ({
    width = "full",
    className = ""
}: {
    width?: number | "full";
    className?: string;
}) => {
    return (
        <div
            aria-hidden
            className={"flex max-w-full items-center gap-3 " + className}
            style={{ maxWidth: width === "full" ? "100%" : width }}
        >
            <span className="h-px flex-1 bg-linear-to-r from-transparent to-info/45" />
            <svg viewBox="0 0 6 16" className="h-4 w-1.5 overflow-visible">
                <polygon
                    points="3,0 6,8 3,16 0,8"
                    className="fill-info/15 stroke-info stroke-1 drop-shadow-[0_0_4px_var(--color-info)]"
                    vectorEffect="non-scaling-stroke"
                />
            </svg>
            <span className="h-px flex-1 bg-linear-to-l from-transparent to-info/45" />
        </div>
    );
};

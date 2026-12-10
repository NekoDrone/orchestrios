import { useEffect, useState } from "react";

export const useActiveSection = ({
    ids,
    offset = 160
}: {
    ids: Array<string>;
    offset?: number;
}): string | null => {
    const [activeId, setActiveId] = useState<string | null>(ids[0] ?? null);

    useEffect(() => {
        if (ids.length === 0) {
            setActiveId(null);
            return;
        }

        let frame = 0;

        const resolve = () => {
            frame = 0;

            const atBottom =
                window.scrollY + window.innerHeight >=
                document.documentElement.scrollHeight - 2;
            if (atBottom) {
                setActiveId(ids[ids.length - 1]);
                return;
            }

            let next = ids[0];
            for (const id of ids) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= offset) next = id;
            }
            setActiveId(next);
        };

        const onScroll = () => {
            if (frame) return;
            frame = requestAnimationFrame(resolve);
        };

        resolve();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);

        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [ids, offset]);

    return activeId;
};

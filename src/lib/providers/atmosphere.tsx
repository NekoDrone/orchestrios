import {
    DEFAULT_ATMOSPHERE_COLOR,
    DEFAULT_BOTTOM_ATMOSPHERE_COLOR,
} from "#/lib/utils/color";
import { createContext, useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type AtmosphereContextValue = {
    /** glow on top */
    color: string;
    setColor: (color: string) => void;
    resetColor: () => void;
    /** glow from below */
    bottomColor: string;
    setBottomColor: (color: string) => void;
    resetBottomColor: () => void;
};

export const AtmosphereContext = createContext<AtmosphereContextValue | null>(
    null,
);

export const AtmosphereProvider = ({ children }: { children: ReactNode }) => {
    const [color, setColor] = useState(DEFAULT_ATMOSPHERE_COLOR);
    const [bottomColor, setBottomColor] = useState(
        DEFAULT_BOTTOM_ATMOSPHERE_COLOR,
    );

    const resetColor = useCallback(
        () => setColor(DEFAULT_ATMOSPHERE_COLOR),
        [],
    );
    const resetBottomColor = useCallback(
        () => setBottomColor(DEFAULT_BOTTOM_ATMOSPHERE_COLOR),
        [],
    );

    const value = useMemo(
        () => ({
            color,
            setColor,
            resetColor,
            bottomColor,
            setBottomColor,
            resetBottomColor,
        }),
        [color, resetColor, bottomColor, resetBottomColor],
    );

    return (
        <AtmosphereContext.Provider value={value}>
            {children}
        </AtmosphereContext.Provider>
    );
};

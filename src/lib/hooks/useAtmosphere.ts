import { AtmosphereContext } from "#/lib/providers/atmosphere";
import { useContext, useEffect } from "react";

export const useAtmosphere = () => {
    const context = useContext(AtmosphereContext);
    if (!context) {
        throw new Error(
            "useAtmosphere must be used within an AtmosphereProvider"
        );
    }
    return context;
};

export const useAtmosphereColor = (color: string) => {
    const { setColor, resetColor } = useAtmosphere();

    useEffect(() => {
        setColor(color);
        return resetColor;
    }, [color, setColor, resetColor]);
};

export const useBottomAtmosphereColor = (color: string) => {
    const { setBottomColor, resetBottomColor } = useAtmosphere();

    useEffect(() => {
        setBottomColor(color);
        return resetBottomColor;
    }, [color, setBottomColor, resetBottomColor]);
};

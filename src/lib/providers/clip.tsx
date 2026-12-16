import {
    createContext,
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

export type ClipContextValue = {
    activeSrc: string | null;
    setActiveSrc: Dispatch<SetStateAction<string | null>>;
    volume: number;
    setVolume: (volume: number) => void;
    muted: boolean;
    setMuted: (muted: boolean) => void;
};

export const ClipContext = createContext<ClipContextValue | null>(null);

const VOLUME_KEY = "clip-volume";
const MUTED_KEY = "clip-muted";
const DEFAULT_VOLUME = 0.8;

const store = (key: string, value: string) => {
    try {
        localStorage.setItem(key, value);
    } catch {}
};

export const ClipProvider = ({ children }: { children: ReactNode }) => {
    const [activeSrc, setActiveSrc] = useState<string | null>(null);
    const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
    const [muted, setMutedState] = useState(false);

    useEffect(() => {
        try {
            const storedVolume = localStorage.getItem(VOLUME_KEY);
            if (storedVolume !== null)
                setVolumeState(Math.min(Math.max(Number(storedVolume), 0), 1));
            setMutedState(localStorage.getItem(MUTED_KEY) === "true");
        } catch {}
    }, []);

    const setVolume = useCallback((v: number) => {
        setVolumeState(v);
        setMutedState(false);
        store(VOLUME_KEY, String(v));
        store(MUTED_KEY, "false");
    }, []);

    const setMuted = useCallback((m: boolean) => {
        setMutedState(m);
        store(MUTED_KEY, String(m));
    }, []);

    const value = useMemo(
        () => ({ activeSrc, setActiveSrc, volume, setVolume, muted, setMuted }),
        [activeSrc, volume, setVolume, muted, setMuted]
    );

    return (
        <ClipContext.Provider value={value}>{children}</ClipContext.Provider>
    );
};

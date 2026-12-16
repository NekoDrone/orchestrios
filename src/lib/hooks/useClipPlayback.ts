import { ClipContext } from "#/lib/providers/clip";
import { useContext, useEffect, useRef, useState } from "react";

export type ClipStatus = "idle" | "loading" | "playing";

export const useClip = () => {
    const context = useContext(ClipContext);
    if (!context) throw new Error("useClip must be used within a ClipProvider");
    return context;
};

export const useClipPlayback = (src: string) => {
    const { activeSrc, setActiveSrc, volume, muted } = useClip();
    const audioRef = useRef<HTMLAudioElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const [status, setStatus] = useState<ClipStatus>("idle");
    const [elapsed, setElapsed] = useState(0);
    const [duration, setDuration] = useState(0);
    const active = activeSrc === src;

    const setProgress = (fraction: number) => {
        if (progressRef.current)
            progressRef.current.style.transform = `scaleX(${fraction})`;
    };

    const reset = () => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.pause();
        audio.currentTime = 0;
        setProgress(0);
        setElapsed(0);
    };

    const release = () =>
        setActiveSrc((current) => (current === src ? null : current));

    useEffect(() => {
        if (!active) reset();
    }, [active]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.volume = volume;
        audio.muted = muted;
    }, [volume, muted]);

    useEffect(() => {
        if (!active) return;
        let frame = 0;
        const tick = () => {
            const audio = audioRef.current;
            if (audio && audio.duration)
                setProgress(audio.currentTime / audio.duration);
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [active]);

    const toggle = () => {
        const audio = audioRef.current;
        if (!audio) return;
        if (!audio.paused) {
            audio.pause();
            return;
        }
        setActiveSrc(src);
        audio.play().catch(() => {
            setStatus("idle");
            release();
        });
    };

    const seekTo = (seconds: number) => {
        const audio = audioRef.current;
        if (!audio || !audio.duration) return;
        audio.currentTime = Math.min(Math.max(seconds, 0), audio.duration);
        setProgress(audio.currentTime / audio.duration);
        setElapsed(Math.floor(audio.currentTime));
    };

    const seek = (fraction: number) => seekTo(fraction * duration);

    const seekBy = (seconds: number) =>
        seekTo((audioRef.current?.currentTime ?? 0) + seconds);

    const audioProps = {
        ref: audioRef,
        src,
        preload: "none",
        onPlay: () => setStatus("loading"),
        onWaiting: () => setStatus("loading"),
        onPlaying: () => setStatus("playing"),
        onPause: () => setStatus("idle"),
        onLoadedMetadata: (e: { currentTarget: HTMLAudioElement }) =>
            setDuration(e.currentTarget.duration),
        onTimeUpdate: (e: { currentTarget: HTMLAudioElement }) =>
            setElapsed(Math.floor(e.currentTarget.currentTime)),
        onEnded: () => {
            reset();
            release();
        },
        onError: () => {
            setStatus("idle");
            release();
        }
    } as const;

    return {
        status,
        active,
        elapsed,
        duration,
        toggle,
        seek,
        seekBy,
        audioProps,
        progressRef
    };
};

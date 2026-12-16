import { useClip } from "#/lib/hooks/useClipPlayback";
import {
    SpeakerHighIcon,
    SpeakerLowIcon,
    SpeakerXIcon
} from "@phosphor-icons/react";

export const ClipVolume = ({ className = "" }: { className?: string }) => {
    const { volume, setVolume, muted, setMuted } = useClip();
    const silent = muted || volume === 0;
    const Icon = silent
        ? SpeakerXIcon
        : volume < 0.5
          ? SpeakerLowIcon
          : SpeakerHighIcon;

    return (
        <div className={`flex items-center gap-2 text-subtext ${className}`}>
            <button
                type="button"
                onClick={() => setMuted(!muted)}
                aria-label={muted ? "Unmute clips" : "Mute clips"}
                className="cursor-pointer hover:text-info focus-visible:text-info transition-colors outline-none"
            >
                <Icon size={14} />
            </button>
            <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Clip volume"
                className="flex-1 min-w-0 h-1 cursor-pointer accent-info"
            />
        </div>
    );
};

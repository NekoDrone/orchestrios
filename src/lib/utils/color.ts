export const MOTHERCRYSTAL_ATMOSPHERE_COLOR = "#18a9f721";

export const DEFAULT_ATMOSPHERE_COLOR = "rgba(97, 126, 180, 0.13)";

export const DEFAULT_BOTTOM_ATMOSPHERE_COLOR = MOTHERCRYSTAL_ATMOSPHERE_COLOR;

export const hexToRgba = (hex: string, opacity?: number): string => {
    let normalized = hex.replace("#", "").trim();
    if (normalized.length === 3 || normalized.length === 4) {
        normalized = normalized
            .split("")
            .map((c) => c + c)
            .join("");
    }
    const r = parseInt(normalized.slice(0, 2), 16);
    const g = parseInt(normalized.slice(2, 4), 16);
    const b = parseInt(normalized.slice(4, 6), 16);
    const hasAlphaChannel = normalized.length === 8;
    const alpha =
        opacity ??
        (hasAlphaChannel ? parseInt(normalized.slice(6, 8), 16) / 255 : 1);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/**
 * Each release's own colour, taken from its soundtrack art, keyed by release slug. Only
 * the release itself: a patch (e.g. 2.1) doesn't inherit its expansion's colour.
 */
export const RELEASE_COLOR: Record<string, string> = {
    "1.00_vanilla": "#9b1b1f",
    "2.00_a-realm-reborn": "#007ac3"
};

/** How strongly a release colour tints the atmosphere; matches the other atmospheres (0x21). */
const RELEASE_ATMOSPHERE_OPACITY = 0x21 / 255;

/** Per-release tint, keyed by release slug. Unlisted releases fall back to default. */
export const RELEASE_ATMOSPHERE_COLOR: Record<string, string> =
    Object.fromEntries(
        Object.entries(RELEASE_COLOR).map(([slug, hex]) => [
            slug,
            hexToRgba(hex, RELEASE_ATMOSPHERE_OPACITY)
        ])
    );

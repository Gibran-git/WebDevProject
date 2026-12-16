import { useTranslation } from "react-i18next";

// AI-assisted - see AI-USAGE.md #14.
// the met only publishes english text, so it can't be translated. these are the exceptions:
// wording toArtwork (api/met.js) fills in itself when a record has a blank field.
// matching on the text also covers artworks that were saved before translations existed
const FALLBACKS = new Map([
    ["Untitled", "untitled"],
    ["Unknown artist", "unknownArtist"],
    ["Undated", "undated"],
    ["Unknown medium", "unknownMedium"],
    ["Dimensions unavailable", "noDimensions"],
    ["Dates unknown", "unknownDates"],
    ["Nationality unknown", "unknownNationality"],
    ["No additional context is available for this work.", "noContext"],
]);

// returns a function that translates our fallback wording and leaves real met text alone
export function useMetText() {
    const { t } = useTranslation();
    return (value) => FALLBACKS.has(value) ? t(`artwork.fallback.${FALLBACKS.get(value)}`) : value;
}

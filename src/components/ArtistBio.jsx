// AI-assisted - see AI-USAGE.md #1 and #14.
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useMetText } from "../hooks/useMetText.js";
import MetText from "./MetText.jsx";

export default function ArtistBio({ artist }) {
    const { t } = useTranslation();
    const metText = useMetText();
    const biographyId = useId();
    const name = metText(artist.name);
    // without a bio from the met, the summary is only the artist's name
    const hasBio = artist.summary !== `${artist.name}.`;

    return (
        <section className="info-panel" aria-labelledby={`${biographyId}-heading`}>
            <p className="eyebrow">{t("detail.behindArtwork")}</p>
            <h2 id={`${biographyId}-heading`}>{t("detail.aboutArtist", { artist: name })}</h2>
            <p className="muted"><MetText value={artist.nationality} /> · <MetText value={artist.lifespan} /></p>
            <p>{hasBio ? <MetText value={artist.summary} /> : `${name}.`}</p>
        </section>
    );
}

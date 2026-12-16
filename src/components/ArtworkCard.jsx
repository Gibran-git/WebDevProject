import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";
import { OfflineImagesContext } from "../data/artworks.js";
// AI-assisted foundation and integration - see AI-USAGE.md #1 and #2.
import ArtworkImage from "./ArtworkImage.jsx";
import MetText from "./MetText.jsx";
import { useMetText } from "../hooks/useMetText.js";

// AI-assisted - see AI-USAGE.md #13 and #14.
export default function ArtworkCard({ artwork, isSaved, onToggleSave }) {
    const { t } = useTranslation();
    const metText = useMetText();
    const location = useLocation();
    const offline = useContext(OfflineImagesContext);
    return (
        <li>
            <article className="artwork-card">
                <Link className="artwork-open" to={`/${artwork.id}`} state={{ from: location.pathname, originState: location.state, offline }}>
                    {/* placeholder fallback for broken/missing api images */}
                    <ArtworkImage
                        artwork={artwork}
                        width="600"
                        height="440"
                        loading="lazy"
                    />
                    <span className="card-content">
                        <span className="eyebrow"><MetText value={artwork.movement} /></span>
                        <span className="card-title"><MetText value={artwork.title} /></span>
                        <span className="card-artist">{metText(artwork.artist.name)}</span>
                        <span className="card-link">{t("artwork.explore")} <span aria-hidden="true">→</span></span>
                    </span>
                </Link>
                <div className="card-actions">
                    <button
                        className="save-button"
                        type="button"
                        aria-pressed={isSaved}
                        aria-label={t("artwork.saveLabel", { title: metText(artwork.title) })}
                        onClick={() => onToggleSave(artwork)}
                    >
                        <span aria-hidden="true">{isSaved ? "★" : "☆"} </span>
                        {t(isSaved ? "artwork.saved" : "artwork.save")}
                    </button>
                </div>
            </article>
        </li>
    );
}

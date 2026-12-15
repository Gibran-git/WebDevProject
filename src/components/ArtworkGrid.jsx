// AI-assisted integration - see AI-USAGE.md #2 and #13.
import { useTranslation } from "react-i18next";
import ArtworkCard from "./ArtworkCard.jsx";

export default function ArtworkGrid({ artworks, savedIds, onToggleSave }) {
    const { t, i18n } = useTranslation();

    if (artworks.length === 0) {
        return <p className="empty-message" lang={i18n.resolvedLanguage}>{t("artwork.emptyGrid")}</p>;
    }

    return (
        <ul className="artwork-grid" lang={i18n.resolvedLanguage}>
            {artworks.map((item) => (
                <ArtworkCard
                    key={item.id}
                    artwork={item}
                    isSaved={savedIds.includes(item.id)}
                    onToggleSave={onToggleSave}
                />
            ))}
        </ul>
    );
}

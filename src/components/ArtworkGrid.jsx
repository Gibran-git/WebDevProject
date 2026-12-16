// AI-assisted integration - see AI-USAGE.md #2, #13, and #14.
import { useTranslation } from "react-i18next";
import ArtworkCard from "./ArtworkCard.jsx";

export default function ArtworkGrid({ artworks, savedIds, onToggleSave }) {
    const { t } = useTranslation();

    if (artworks.length === 0) {
        return <p className="empty-message">{t("artwork.emptyGrid")}</p>;
    }

    return (
        <ul className="artwork-grid">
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

// AI-assisted - see AI-USAGE.md #1 and #14.
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useMetText } from "../hooks/useMetText.js";
import ArtistBio from "./ArtistBio.jsx";
import ArtworkImage from "./ArtworkImage.jsx";
import ArtworkViewer from "./ArtworkViewer.jsx";
import DiscussionThreads from "./DiscussionThreads.jsx";
import MetText from "./MetText.jsx";

// toArtwork wraps the met's department and classification in an english sentence; take them back out to translate it
function heldInCollection(context) {
    return context?.match(/^Held in the Met's (.+) collection\.$/)?.[1];
}

export default function ArtworkDetail({ artwork, onBack, backLabel, onSearchArtist, threads, onAddThread, onAddReply, onEditThread, onDeleteThread, onEditReply, onDeleteReply, headingRef }) {
    const { t } = useTranslation();
    const metText = useMetText();
    const [viewerOpen, setViewerOpen] = useState(false);
    const artistName = artwork.artist.name.trim();
    const canSearchArtist = artistName && artistName.toLowerCase() !== "unknown artist";
    const title = metText(artwork.title);
    const collection = heldInCollection(artwork.context);

    return (
        <>
            <button className="text-button back-button" type="button" onClick={onBack}>
                <span aria-hidden="true">← </span>{backLabel}
            </button>
            <div className="detail-layout">
                <figure className="artwork-figure">
                    <div className="image-frame">
                        <button className="image-viewport artwork-preview" type="button"
                            aria-label={t("detail.viewTitleFullscreen", { title })} aria-haspopup="dialog"
                            onClick={() => setViewerOpen(true)}>
                            {/* this used to live in ArtworkDetailModal, which was deleted in #24 (also news to me) */}
                            <ArtworkImage artwork={artwork} />
                        </button>
                    </div>
                    <button className="text-button zoom-button" type="button" aria-haspopup="dialog"
                        onClick={() => setViewerOpen(true)}>
                        {t("detail.viewFullscreen")}
                    </button>
                    {viewerOpen && <ArtworkViewer artwork={artwork} onClose={() => setViewerOpen(false)} />}
                    <figcaption lang="en">
                        {[artwork.museum, artwork.credit].filter(Boolean).join(" · ")}
                    </figcaption>
                </figure>
                <div>
                    <p className="eyebrow"><MetText value={artwork.movement} /></p>
                    <h1 ref={headingRef} tabIndex="-1"><MetText value={artwork.title} /></h1>
                    <p className="artist-line">
                        {canSearchArtist ? (
                            <button
                                className="artist-search"
                                type="button"
                                onClick={() => onSearchArtist(artistName)}
                                aria-label={t("detail.searchArtist", { artist: artistName })}
                            >
                                {artistName}
                            </button>
                        ) : metText(artwork.artist.name)}
                        {" · "}<MetText value={artwork.date} />
                    </p>
                    <p>
                        <Trans
                            i18nKey={artwork.date === "Undated" ? "detail.description" : "detail.descriptionDated"}
                            values={{ artist: metText(artwork.artist.name) }}
                            components={{ work: <MetText value={artwork.title} />, date: <MetText value={artwork.date} /> }}
                        />
                    </p>
                    <dl className="artwork-facts">
                        <div><dt>{t("detail.medium")}</dt><dd><MetText value={artwork.medium} /></dd></div>
                        <div><dt>{t("detail.dimensions")}</dt><dd><MetText value={artwork.dimensions} /></dd></div>
                    </dl>
                    <ArtistBio artist={artwork.artist} />
                    <section className="context-panel" aria-labelledby="context-heading">
                        <h2 id="context-heading">{t("detail.culturalContext")}</h2>
                        <p>
                            {collection
                                ? <Trans i18nKey="detail.heldIn" components={{ collection: <MetText value={collection} /> }} />
                                : <MetText value={artwork.context} />}
                        </p>
                    </section>
                    <a className="source-link" href={artwork.sourceUrl}>
                        {t("detail.museumRecord")} <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </div>
            <DiscussionThreads
                artworkId = {artwork.id}
                threads = {threads}
                onAddThread = {onAddThread}
                onAddReply = {onAddReply}
                onEditThread = {onEditThread}
                onDeleteThread = {onDeleteThread}
                onEditReply = {onEditReply}
                onDeleteReply = {onDeleteReply}
            />
        </>
    );
}

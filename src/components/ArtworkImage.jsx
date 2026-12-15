/*
helper component to display artwork images with a fallback
placeholder if error occurs or image is missing
*/

import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { OfflineImagesContext, offlineImages } from "../data/artworks.js";
// AI-assisted - see AI-USAGE.md #13.
export default function ArtworkImage({ artwork, className, highResolution = false, alt = artwork.imageAlt || artwork.title, ...imgProps }) {
  const { t, i18n } = useTranslation();
  const offline = useContext(OfflineImagesContext);
  const localSrc = offlineImages.get(artwork.id);
  // if the remote image fails, retry with the downloaded copy when we have one
  const candidates = [...new Set([offline && localSrc, highResolution && artwork.fullImage, artwork.image, localSrc].filter(Boolean))];
  const [failedSrcs, setFailedSrcs] = useState([]);
  const src = candidates.find((candidate) => !failedSrcs.includes(candidate));

  if (!src) {
    return (
      // show placeholder if image fails to load or is missing
      <div className={`image-placeholder ${className ?? ""}`.trim()} role="img" aria-label={alt} lang={i18n.resolvedLanguage}>
        {t("artwork.imageUnavailable")}
      </div>
    );
  }
  return (
    // show the actual image if it loads successfully
    // imgProps passes through width/height/loading etc. so the card keeps its layout hints
    <img
      {...imgProps}
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailedSrcs((previous) => [...previous, src])}
    />
  );
}

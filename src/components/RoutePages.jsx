// AI-assisted - see AI-USAGE.md #14.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { fetchArtworkById } from "../api/met.js";
import { artworks as localArtworks, OfflineImagesContext } from "../data/artworks.js";
import ArtworkDetail from "./ArtworkDetail.jsx";
import CommunityBoards from "./CommunityBoards.jsx";
import { useMetText } from "../hooks/useMetText.js";

// focus moves when the page's state changes, not its wording, so switching language leaves focus alone
function usePageHeading(title, state) {
    const headingRef = useRef(null);
    useEffect(() => {
        headingRef.current?.focus();
    }, [state]);
    useEffect(() => {
        document.title = `${title} | Exhibito`;
    }, [title]);
    return headingRef;
}

export function NotFound({ kind = "page" }) {
    const { t } = useTranslation();
    const title = t(`notFound.${kind}`);
    const headingRef = usePageHeading(title, kind);
    return (
        <section className="collection-intro">
            <h1 ref={headingRef} tabIndex="-1">{title}</h1>
            <p>{t("notFound.explanation")}</p>
            <Link to="/">{t("back.collection")}</Link>
        </section>
    );
}

export function BoardRoute({ boards, ...props }) {
    const { t } = useTranslation();
    const { boardId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const board = boards.find((item) => String(item.id) === boardId);
    if (!board) return <NotFound kind="board" />;
    const origin = location.state?.from;
    const backTo = origin === "/account" || origin === "/community"
        ? origin : board.owner === "You" ? "/account" : "/community";
    return (
        <CommunityBoards
            {...props}
            boards={boards}
            selectedBoard={board}
            onSelectBoard={() => navigate(backTo)}
            backLabel={t(backTo === "/account" ? "back.account" : "back.community")}
        />
    );
}

export function ArtworkRoute(props) {
    const { artworkId } = useParams();
    if (!/^met-\d+$/.test(artworkId)) return <NotFound />;
    return <ArtworkPage key={artworkId} artworkId={artworkId} {...props} />;
}

function ArtworkPage({ artworkId, artworks, savedArtworks, boards, collectionOffline, threads, ...detailProps }) {
    const { t } = useTranslation();
    const metText = useMetText();
    const location = useLocation();
    const navigate = useNavigate();
    const [result, setResult] = useState(() => {
        const artwork = artworks.find((item) => item.id === artworkId)
            ?? savedArtworks.find((item) => item.id === artworkId)
            ?? boards.flatMap((board) => board.artworks ?? []).find((item) => item.id === artworkId);
        return artwork ? {
            artwork,
            offline: location.state?.offline ?? (collectionOffline && artworks.includes(artwork)),
            status: "ready",
        } : { status: "loading" };
    });
    const [attempt, setAttempt] = useState(0);
    const needsFetch = result.status === "loading";
    const title = result.artwork ? metText(result.artwork.title) : t(needsFetch ? "detail.loading" : "notFound.artwork");
    const headingRef = usePageHeading(title, result.status);

    useEffect(() => {
        if (!needsFetch) return;
        const controller = new AbortController();
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]);
        fetchArtworkById(artworkId, { signal }).then((artwork) => {
            if (!controller.signal.aborted) {
                setResult(artwork ? { status: "ready", artwork, offline: false } : { status: "missing" });
            }
        }).catch(() => {
            if (controller.signal.aborted) return;
            const artwork = localArtworks.find((item) => item.id === artworkId);
            setResult(artwork ? { status: "ready", artwork, offline: true } : { status: "error" });
        });
        return () => controller.abort();
    }, [artworkId, attempt, needsFetch]);

    const origin = location.state?.from;
    const backTo = typeof origin === "string" && /^\/(?:account|community|boards\/[^/]+)?$/.test(origin)
        ? origin : "/";
    const backLabel = t(backTo.startsWith("/boards/") ? "back.board"
        : backTo === "/account" ? "back.account"
            : backTo === "/community" ? "back.community" : "back.collection");
    const goBack = () => navigate(backTo, { state: location.state?.originState });

    if (result.status === "missing") return <NotFound kind="artwork" />;
    if (result.status !== "ready") {
        return (
            <section className="collection-intro" aria-busy={needsFetch}>
                <h1 ref={headingRef} tabIndex="-1">{title}</h1>
                <p role={needsFetch ? "status" : "alert"}>
                    {t(needsFetch ? "detail.fetching" : "detail.fetchError")}
                </p>
                {result.status === "error" && (
                    <button type="button" onClick={() => {
                        setResult({ status: "loading" });
                        setAttempt((value) => value + 1);
                    }}>{t("actions.tryAgain")}</button>
                )}
                <Link to={backTo} state={location.state?.originState}>{backLabel}</Link>
            </section>
        );
    }
    return (
        <OfflineImagesContext.Provider value={result.offline}>
            {result.offline && <p className="status-notice" role="status">{t("detail.offline")}</p>}
            <ArtworkDetail
                {...detailProps}
                artwork={result.artwork}
                threads={threads.filter((thread) => thread.artworkId === artworkId)}
                headingRef={headingRef}
                onBack={goBack}
                backLabel={backLabel}
            />
        </OfflineImagesContext.Provider>
    );
}

// AI-assisted - see AI-USAGE.md #14.
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import ArtworkGrid from "./ArtworkGrid.jsx";
import {artworks} from "../data/artworks.js";
import ArtworkImage from "./ArtworkImage.jsx";
import OptionsMenu from "./OptionsMenu.jsx";

// AI-assisted - see AI-USAGE.md #7
const getArtworks = (board) => board.artworks ?? artworks.filter((artwork) => board.artworkIds.includes(artwork.id));

const getCover = (board) => {
    const boardArtworks = getArtworks(board);
    return boardArtworks.find((artwork) => artwork.id === board.coverId) ?? boardArtworks[0];
};

// the placeholder members write in english; we don't know what language the visitor writes in
const boardLang = (board) => board.owner === "You" ? undefined : "en";

export function BoardList({boards, onEditBoard, onDeleteBoard}){
    const { t } = useTranslation();
    const location = useLocation();
    return (
        <ul className = "artwork-grid">
            {boards.map((board) => (
                <li className = "board-item" key = {board.id}>
                    <Link className = "artwork-card" to={`/boards/${board.id}`} state={{ from: location.pathname }}>
                        {getCover(board) && <ArtworkImage artwork = {getCover(board)} />}
                        <span className = "card-content">
                            <span className = "eyebrow"> {t(`boards.kinds.${board.kind}`, board.kind ?? "")}{board.isPublic === false && ` · ${t("boards.private")}`} </span>
                            <span className = "card-title" lang = {boardLang(board)}> {board.title} </span>
                            <span className = "card-artist">
                                {board.owner === "You" ? t("boards.byYou") : t("boards.by", { owner: board.owner })} · {t("boards.artCount", { count: getArtworks(board).length })}
                            </span>
                            {board.description && <span className = "card-description" lang = {boardLang(board)}>{board.description}</span>}
                            <span className = "card-link"> {t("boards.view")} <span aria-hidden = "true"> → </span></span>
                        </span>
                    </Link>
                    {board.owner === "You" && (
                        <OptionsMenu name = "board" onEdit = {() => onEditBoard(board)} onDelete = {() => onDeleteBoard(board.id)} />
                    )}
                </li>
            ))}
        </ul>
    );
}

export default function CommunityBoards({ boards, selectedBoard, onSelectBoard, savedIds, onToggleSave, onEditBoard, onDeleteBoard, backLabel, headingRef}){
    const { t } = useTranslation();
    if(selectedBoard) {
        return (
            <>
                <button className = "text-button back-button" type = "button" onClick = {() => onSelectBoard(null)}>
                    <span aria-hidden = "true"> ← </span> {backLabel}
                </button>
                {/* AI-assisted - see AI-USAGE.md #5 */}
                <section className = "collection-intro" aria-labelledby= "board-heading">
                    <p className = "eyebrow"> {t(`boards.kinds.${selectedBoard.kind}`, selectedBoard.kind ?? "")}{selectedBoard.isPublic === false && ` · ${t("boards.private")}`} · {selectedBoard.owner === "You" ? t("discussion.you") : selectedBoard.owner} </p>
                    <div className = "post-header">
                        <h1 id = "board-heading" ref = {headingRef} tabIndex = "-1" lang = {boardLang(selectedBoard)}> {selectedBoard.title}</h1>
                        {selectedBoard.owner === "You" && (
                            <OptionsMenu name = "board" onEdit = {() => onEditBoard(selectedBoard)} onDelete = {() => onDeleteBoard(selectedBoard.id)} />
                        )}
                    </div>
                    {selectedBoard.description && <p lang = {boardLang(selectedBoard)}>{selectedBoard.description} </p> }
                </section>
                <ArtworkGrid
                    artworks = {getArtworks(selectedBoard)}
                    savedIds = {savedIds}
                    onToggleSave = {onToggleSave}
                />
            </>
        );
    }
    return (
        <>
            <section className = "collection-intro" aria-labelledby = "community-heading">
                <p className = "eyebrow"> {t("boards.eyebrow")}</p>
                <h1 id = "community-heading" ref = {headingRef} tabIndex = "-1">
                    {t("boards.heading")}
                </h1>
                <p>
                    {t("boards.intro")}
                </p>
            </section>
            <BoardList
                boards = {boards}
                onEditBoard = {onEditBoard}
                onDeleteBoard = {onDeleteBoard}
            />
        </>
    );
}
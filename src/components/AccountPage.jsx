// AI-assisted - see AI-USAGE.md #14.
import { useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import {useContext, useEffect, useId, useRef, useState} from "react";
import ArtworkGrid from "./ArtworkGrid.jsx";
import ArtworkImage from "./ArtworkImage.jsx"
import {BoardList} from "./CommunityBoards.jsx";
import MetText from "./MetText.jsx";
import {useMetText} from "../hooks/useMetText.js";
import {OfflineImagesContext} from "../data/artworks.js";

const MAX_TITLE = 100;
const MAX_DESCRIPTION = 200;



// AI-assisted - see AI-USAGE.md #8

function ArtworkPicker ({savedArtworks, selectedIds, onToggle, onSearch, onClose}){
    const { t } = useTranslation();
    const metText = useMetText();
    const [input, setInput] = useState("");
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [status, setStatus] = useState("idle");
    const collectionOffline = useContext(OfflineImagesContext);
    const dialogRef = useRef(null);
    const controllerRef = useRef(null);
    const headingId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if(!dialog.open) dialog.showModal();
        return () => controllerRef.current?.abort();
    }, []);

    function handleSearch(event){
        event.preventDefault();
        const trimmed = input.trim();
        controllerRef.current?.abort();
        setQuery(trimmed);
        if(!trimmed){
            setStatus("idle");
            return;
        }
        const controller = new AbortController();
        controllerRef.current = controller;
        setStatus("loading");
        onSearch(trimmed, controller.signal)
            .then((response) => {
                if (controller.signal.aborted) return;
                setResults(response.results);
                setStatus(response.error ? "offline" : "done");
            });
    }

    function handleBackToSaved(){
        controllerRef.current?.abort();
        setInput("");
        setQuery("");
        setStatus("idle");
    }

    const shown = query ? results : savedArtworks;

    return (
        <dialog
            className = "picker-dialog"
            ref = {dialogRef}
            aria-labelledby = {headingId}
            onClose = {onClose}
            onClick = {(event) => event.target === event.currentTarget && dialogRef.current.close()}
        >
            <div className = "picker-header">
                <h2 id = {headingId}>{t("boardForm.addArtwork")}</h2>
                <form className = "picker-search" role = "search" onSubmit = {handleSearch}>
                    <input
                        type = "search"
                        aria-label = {t("header.searchArtworks")}
                        placeholder = {t("picker.searchPlaceholder")}
                        value = {input}
                        onChange = {(event) => setInput(event.target.value)}
                    />
                    <button className = "primary-button" type = "submit">{t("header.search")}</button>
                    {query && <button className = "text-button" type = "button" onClick = {handleBackToSaved}>{t("picker.backToSaved")}</button>}
                </form>
            </div>
            <div className = "picker-results">
                <h3>{query ? t("collection.searchResults", { query }) : t("picker.savedArt")}</h3>
                {status === "loading" && <p className = "helper" role = "status">{t("picker.searching")}</p>}
                {status === "offline" && <p className="helper" role="status">{t("picker.offline")}</p>}
                {status !== "loading" && shown.length === 0 && (
                    <p className = "helper">{t(query ? "picker.noResults" : "picker.noSavedArt")}</p>
                )}
                {status !== "loading" && shown.length > 0 && (
                    <OfflineImagesContext.Provider value={query ? status === "offline" : collectionOffline}>
                    <div className = "picker-grid">
                        {shown.map((artwork) => (
                            <label className = {`picker-tile${selectedIds.includes(artwork.id) ? " is-selected" : ""}`} key = {artwork.id}>
                                <input type = "checkbox" checked = {selectedIds.includes(artwork.id)} onChange = {() => onToggle(artwork)} />
                                <ArtworkImage artwork = {artwork} />
                                <span className = "tile-title"><MetText value = {artwork.title} /></span>
                                <span className = "tile-artist">{metText(artwork.artist.name)}</span>
                            </label>
                        ))}
                    </div>
                    </OfflineImagesContext.Provider>
                )}
            </div>
            <div className = "picker-footer">
                <span className = "muted">{t("picker.selected", { count: selectedIds.length })}</span>
                <button className = "primary-button" type = "button" onClick = {() => dialogRef.current.close()}>{t("picker.done")}</button>
            </div>
        </dialog>
    );
}

function BoardForm ({board, savedArtworks, onSave, onCancel, onSearch}){
    const { t } = useTranslation();
    const metText = useMetText();
    const [title, setTitle] = useState(board?.title ?? "");
    const [description, setDescription] = useState(board?.description ?? "");
    const [isPublic, setIsPublic] = useState(board?.isPublic ?? false);
    const [selected, setSelected] = useState(board?.artworks ?? []);
    const [coverId, setCoverId] = useState(board?.coverId ?? null);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [error, setError] = useState("");
    const formId = useId();
    const cover = selected.some((artwork) => artwork.id === coverId) ? coverId : selected[0]?.id;

    function handleToggle(artwork){
        setSelected((previousArtworks) => (
            previousArtworks.some((item) => item.id === artwork.id)
                ? previousArtworks.filter((item) => item.id !== artwork.id)
                : [...previousArtworks, artwork]
        ));
        setError("");
    }

    function handleSubmit(event){
        event.preventDefault();
        if(title.trim().length < 1){
            setError("noTitle");
            return;
        }
        if(selected.length < 1){
            setError("noArtwork");
            return;
        }
        onSave({
            id: board?.id,
            owner: "You",
            kind: "Collection",
            title: title.trim(),
            description: description.trim(),
            isPublic,
            coverId: cover,
            artworks: selected,
        });
    }

    return (
        <>
            <form className = "thread-form board-form" onSubmit = {handleSubmit}>
                <h2>{t(board ? "boardForm.editHeading" : "boardForm.createHeading")}</h2>
                <label htmlFor = {`${formId}-title`}>{t("boardForm.title")}</label>
                <input
                    id = {`${formId}-title`}
                    type = "text"
                    maxLength = {MAX_TITLE}
                    value = {title}
                    onChange = {(event) => {setTitle(event.target.value); setError("");}}
                />
                <label htmlFor = {`${formId}-description`}>{t("boardForm.description")}</label>
                <textarea
                    id = {`${formId}-description`}
                    maxLength = {MAX_DESCRIPTION}
                    value = {description}
                    onChange = {(event) => setDescription(event.target.value)}
                />
                <p className = "helper">{t("boardForm.descriptionLength", { length: description.length, max: MAX_DESCRIPTION })}</p>
                <div className = "board-field">
                    <span className = "field-title">{t("boardForm.visibility")}</span>
                    <div className = "visibility-switch">
                        <span className = {isPublic ? "" : "is-active"}>{t("boardForm.private")}</span>
                        <button
                            className = "switch"
                            type = "button"
                            role = "switch"
                            aria-checked = {isPublic}
                            aria-label = {t("boardForm.makePublic")}
                            onClick = {() => setIsPublic(!isPublic)}
                        />
                        <span className = {isPublic ? "is-active" : ""}>{t("boardForm.public")}</span>
                    </div>
                    <p className = "helper">
                        {t(isPublic ? "boardForm.publicHelp" : "boardForm.privateHelp")}
                    </p>
                </div>
                <div className = "board-field">
                    <div className = "field-heading">
                        <span className = "field-title">{t("boardForm.artwork")}</span>
                        <button className = "save-button" type = "button" onClick = {() => setPickerOpen(true)}>
                            {t("boardForm.addArtwork")}
                        </button>
                    </div>
                    {selected.length === 0 ? (
                        <p className = "helper">{t("boardForm.noArtwork")}</p>
                    ):(
                        <>
                            <p className = "helper">{t("boardForm.chooseCover")}</p>
                            <div className = "selected-row">
                                {selected.map((artwork) => (
                                    <div className = {`picker-tile${cover === artwork.id ? " is-selected" : ""}`} key = {artwork.id}>
                                        <button className = "tile-remove" type = "button" aria-label = {t("boardForm.remove", { title: metText(artwork.title) })} onClick = {() => handleToggle(artwork)}>
                                            ×
                                        </button>
                                        <ArtworkImage artwork = {artwork} />
                                        <span className = "tile-title"><MetText value = {artwork.title} /></span>
                                        <label className = "picker-cover">
                                            <input type = "radio" name = {`${formId}-cover`} checked = {cover === artwork.id} onChange = {() => setCoverId(artwork.id)} />
                                            {t("boardForm.cover")}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
                <p className = "error" role = "alert">{error && t(`boardForm.errors.${error}`)}</p>
                <div className = "form-actions">
                    <button className = "primary-button" type = "submit">{t(board ? "boardForm.saveChanges" : "boardForm.create")}</button>
                    <button className = "text-button" type = "button" onClick = {onCancel}>{t("actions.cancel")}</button>
                </div>
            </form>
            {pickerOpen && (
                <ArtworkPicker
                    savedArtworks = {savedArtworks}
                    selectedIds = {selected.map((artwork) => artwork.id)}
                    onToggle = {handleToggle}
                    onSearch = {onSearch}
                    onClose = {() => setPickerOpen(false)}
                />
            )}
        </>
    );
}

// AI-assisted - see AI-USAGE.md #5
export default function AccountPage({ savedArtworks, savedIds, myBoards, onSaveBoard, onDeleteBoard, onToggleSave, onSearchArtworks, headingRef}){
    const { t } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();
    // AI-assisted - see AI-USAGE.md #12
    const [boardFilter, setBoardFilter] = useState("all");

    const filteredBoards = myBoards.filter((board) => {
        if (boardFilter === "public") return board.isPublic;
        if (boardFilter === "private") return !board.isPublic;
        return true;
    });
    // AI-assisted - see AI-USAGE.md #12
    function filterStyle(isActive) {
    return {
        padding: "0.45rem 1rem",
        borderRadius: "6px",
        border: "1px solid #2f4f3e",
        backgroundColor: isActive ? "#2f4f3e" : "transparent",
        color: isActive ? "#ffffff" : "#2f4f3e",
        cursor: "pointer",
    };
}
    const [boardForm, onEditBoard] = useState(() =>
        myBoards.find((board) => board.id === location.state?.editBoardId) ?? null,
    );
    useEffect(() => {
        if (location.state?.editBoardId != null) {
            navigate("/account", { replace: true, state: null });
        }
    }, [location.state, navigate]);

    function saveBoard(board) {
        onSaveBoard(board);
        onEditBoard(null);
    }

    return (
        <>
            {/* AI-assisted - see AI-USAGE.md #5 */}
            {/* AI-assisted - see AI-USAGE.md #8 */}
            {!boardForm && (
                <section className = "collection-intro" aria-labelledby = "account-heading">
                    <p className = "eyebrow">{t("account.eyebrow")}</p>
                    <h1 id = "account-heading" ref = {headingRef} tabIndex = "-1">{t("account.heading")}</h1>
                    <p>{t("account.intro")}</p>
                </section>
            )}
            {boardForm ? (
                <BoardForm
                    key = {boardForm.id ?? "new"}
                    board = {boardForm === "new" ? null : boardForm}
                    savedArtworks = {savedArtworks}
                    onSave = {saveBoard}
                    onCancel = {() => onEditBoard(null)}
                    // AI-assisted - see AI-USAGE.md #8
                    onSearch = {onSearchArtworks}
                />
            ):(
                <>
                <section className = "account-section" aria-labelledby = "boards-heading">
                    <div className = "section-heading">
                        <h2 id = "boards-heading">{t("account.boards")}</h2>
                        <button className = "primary-button" type = "button" onClick = {() => onEditBoard("new")}>
                            {t("account.createBoard")}
                        </button>
                    </div>
                    { myBoards.length === 0 ? (
                        <p className = "empty-message">
                            {t("account.noBoards")}
                        </p>
                    ):(
                         // AI-assisted - see AI-USAGE.md #12
                        <>
        
                            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                                <button type="button" style={filterStyle(boardFilter === "all")} onClick={() => setBoardFilter("all")}>{t("account.filterAll")}</button>
                                <button type="button" style={filterStyle(boardFilter === "public")} onClick={() => setBoardFilter("public")}>{t("account.filterPublic")}</button>
                                <button type="button" style={filterStyle(boardFilter === "private")} onClick={() => setBoardFilter("private")}>{t("account.filterPrivate")}</button>
                            </div>

                            {filteredBoards.length === 0 ? (
                                <p className="empty-message">{t(boardFilter === "public" ? "account.noPublicBoards" : "account.noPrivateBoards")}</p>
                            ) : (
                                <BoardList
                                    boards={filteredBoards}
                                    onEditBoard={onEditBoard}
                                    onDeleteBoard={onDeleteBoard}
                                />
                    )}
                </>
                    )}
                </section>
                <section className = "account-section" aria-labelledby = "saved-heading">
                    <h2 id = "saved-heading">{t("account.savedArt")}</h2>
                    { savedArtworks.length === 0 ? (
                        <div className = "empty-state">
                            <p className = "empty-message">
                                {t("account.noSavedArt")}
                            </p>
                        </div>
                    ):(
                        <ArtworkGrid
                            artworks = {savedArtworks}
                            savedIds = {savedIds}
                            onToggleSave = {onToggleSave}
                        />
                    )}
                </section>
            </>
        )}
    </>
);
}
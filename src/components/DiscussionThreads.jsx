// AI-assisted - see AI-USAGE.md #14.
import {useId, useState} from "react";
import { useTranslation } from "react-i18next";
import OptionsMenu from "./OptionsMenu.jsx";

const MAX_TITLE = 100;
const MAX_TEXT = 500;

// the placeholder members write in english; we don't know what language the visitor writes in
const postLang = (post) => post.author === "You" ? undefined : "en";

// App.jsx uses Date.now() as the id of new posts, so the id is also the posting time.
// starter posts have short or text ids and no date
function PostedDate({ id }) {
    const { t } = useTranslation();
    if (typeof id !== "number" || id < 1e12) return null;
    const date = new Date(id);
    return <> · <time dateTime = {date.toISOString()}>{t("discussion.posted", { date })}</time></>;
}

function ReplyForm({ threadId, onAddReply }) {
    const { t } = useTranslation();
    const [reply, setReply] = useState("");
    const [error, setError] = useState("");
    const replyId = useId();

    function handleSubmit(event){
        event.preventDefault();
        const text = reply.trim();
        if(text.length < 1){
            setError("emptyReply");
            return;
        }
        onAddReply(threadId, text);
        setReply("");
    }
    return (
        <form className = "thread-form" onSubmit = {handleSubmit}>
            <label htmlFor = {replyId}>{t("discussion.reply")}</label>
            <textarea
                id = {replyId}
                rows = "2"
                maxLength = {MAX_TEXT}
                value = {reply}
                onChange = {(event) => {setReply(event.target.value); setError(""); }}
            />
            <p className = "error" role = "alert" >{error && t(`discussion.errors.${error}`)}</p>
            <button className = "primary-button" type = "submit">{t("discussion.postReply")}</button>
        </form>
    );
}

function EditForm({ initialTitle, initialText, onSave, onCancel }){
    const { t } = useTranslation();
    const [title, setTitle] = useState(initialTitle ?? "");
    const [text, setText] = useState(initialText);
    const [error, setError] = useState("");
    const editId = useId();
    const hasTitle = initialTitle !== undefined;

    function handleSubmit(event){
        // AI-assisted - see AI-USAGE.md #7
        event.preventDefault();
        if((hasTitle && title.trim().length < 1) || text.trim().length < 1){
            setError(hasTitle ? "emptyTitleOrMessage" : "emptyEditedReply");
            return;
        }
        onSave(title.trim(), text.trim());
    }
    return (
        <form className = "thread-form" onSubmit = {handleSubmit}>
            {hasTitle && (
                <>
                    <label htmlFor = {`${editId}-title`}>{t("discussion.title")}</label>
                    <input
                        id = {`${editId}-title`}
                        type = "text"
                        maxLength = {MAX_TITLE}
                        value = {title}
                        onChange = {(event) => {setTitle(event.target.value); setError("");}}
                    />
                </>
            )}
            <label htmlFor = {`${editId}-text`}>{t(hasTitle ? "discussion.message" : "discussion.reply")}</label>
            <textarea
                id = {`${editId}-text`}
                rows = {hasTitle ? "4" : "2"}
                maxLength = {MAX_TEXT}
                value = {text}
                onChange = {(event) => {setText(event.target.value); setError("");}}
            />
            <p className = "error" role = "alert">{error && t(`discussion.errors.${error}`)}</p>
            <div className = "form-actions">
                <button className = "primary-button" type = "submit">{t("actions.save")}</button>
                <button className = "text-button" type = "button" onClick = {onCancel}>{t("actions.cancel")}</button>
            </div>
        </form>
    );
}

function Thread ({thread, onAddReply, onEditThread, onDeleteThread, onEditReply, onDeleteReply}){
    const { t } = useTranslation();
    const [editing, setEditing] = useState(false);
    const [editingReplyId, setEditingReplyId] = useState(null);
// AI-assisted - see AI-USAGE.md #7
    return (
        <article className = "thread">
            {editing ? (
                <EditForm
                    initialTitle = {thread.title}
                    initialText = {thread.text}
                    onSave = {(title, text)=> {onEditThread(thread.id, title, text); setEditing(false);}}
                    onCancel = {() => setEditing(false)}
                />
            ):(
                <>
                <div className = "post-header">
                    <h3 lang = {postLang(thread)}>{thread.title}</h3>
                    {thread.author === "You" && (
                        <OptionsMenu name = "thread" onEdit = {() => setEditing(true)} onDelete = {() => onDeleteThread(thread.id)} />
                    )}
                </div>
                <p className = "muted">{thread.author === "You" ? t("discussion.startedByYou") : t("discussion.startedBy", { author: thread.author })}<PostedDate id = {thread.id} /></p>
                <p lang = {postLang(thread)}>{thread.text}</p>
                </>
            )}
            {thread.replies.length > 0 && (
                <ul className = "reply-list">
                    {thread.replies.map((reply) => (
                        <li key = {reply.id}>
                            {editingReplyId === reply.id ? (
                                <EditForm
                                    initialText = {reply.text}
                                    onSave = {(title, text) => {onEditReply(thread.id, reply.id, text); setEditingReplyId(null);}}
                                    onCancel = {() => setEditingReplyId(null)}
                                />
                            ):(
                                <div className = "post-header">
                                    <span><strong>{reply.author === "You" ? t("discussion.you") : reply.author}</strong><span className = "muted"><PostedDate id = {reply.id} /></span> : <span lang = {postLang(reply)}>{reply.text}</span></span>
                                    {reply.author === "You" && (
                                        <OptionsMenu name = "reply" onEdit = {() => setEditingReplyId(reply.id)} onDelete = {() => onDeleteReply(thread.id, reply.id)} />
                                    )}
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            <ReplyForm threadId = {thread.id} onAddReply = {onAddReply} />
        </article>
    );
}

export default function DiscussionThreads({artworkId, threads, onAddThread, onAddReply, onEditThread, onDeleteThread, onEditReply, onDeleteReply }){
    const { t } = useTranslation();
    const [title, setTitle] = useState("");
    const [text, setText] = useState("");
    const [error, setError] = useState("");
    const formId = useId();

    function handleSubmit(event){
        event.preventDefault();
        if(title.trim().length < 1 || text.trim().length < 1){
            setError("emptyThread");
            return;
        }
        onAddThread(artworkId, title.trim(), text.trim());
        setTitle("");
        setText("");
        setError("");
    }
    
    return (
        <section className = "discussion" aria-labelledby = {`${formId}-heading`}>
            <h2 id = {`${formId}-heading`}>{t("discussion.heading")}</h2>
            {threads.length === 0 ? (
                <p className = "empty-message">{t("discussion.empty")}</p>
            ):(
                <ul className = "thread-list">
                    {threads.map((thread) => (
                        <li key = {thread.id}>
                            <Thread
                                thread = {thread}
                                onAddReply = {onAddReply}
                                onEditThread = {onEditThread}
                                onDeleteThread = {onDeleteThread}
                                onEditReply = {onEditReply}
                                onDeleteReply = {onDeleteReply}
                            />
                        </li>
                    ))}
                </ul>
            )}
            <form className = "thread-form" onSubmit = {handleSubmit}>
                <h3>{t("discussion.startHeading")}</h3>
                <label htmlFor = {`${formId}-title`}>{t("discussion.title")}</label>
                <input
                    id = {`${formId}-title`}
                    type = "text"
                    maxLength = {MAX_TITLE}
                    value = {title}
                    onChange = {(event) => {setTitle(event.target.value); setError("");}}
                />
                <label htmlFor = {`${formId}-text`}>{t("discussion.message")}</label>
                {/* AI-assisted - see AI-USAGE.md #5 */}
                <textarea
                    id = {`${formId}-text`}
                    rows = "4"
                    maxLength = {MAX_TEXT}
                    value = {text}
                    onChange = {(event) => {setText(event.target.value); setError(""); }}
                />
                <p className = "helper">{t("discussion.limits", { title: MAX_TITLE, text: MAX_TEXT })}</p>
                <p className = "error" role = "alert">{error && t(`discussion.errors.${error}`)}</p>
                <button className = "primary-button" type = "submit">{t("discussion.start")}</button>
                </form>
        </section>
    );
}
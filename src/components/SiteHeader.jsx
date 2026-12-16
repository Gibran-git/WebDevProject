import { Link, NavLink } from "react-router";
import { useTranslation } from "react-i18next";

// AI-assisted - see AI-USAGE.md #13 and #14.
export default function SiteHeader({ searchInput, onSearchInputChange, onSearchSubmit, onLogoClick, savedCount = 0}){
    const { t, i18n } = useTranslation();

    function handleSubmit(event){
        event.preventDefault();
        onSearchSubmit();
    }
    // AI-assisted - see AI-USAGE.md #5
    return (
        <header className = "site-header">
            <div className = "header-content">
                <Link className = "brand" to="/" onClick={(event) => {
                    if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onLogoClick();
                }}>
                    Exhibito <span aria-hidden = "true">.</span>
                </Link>
                <form className = "header-search" role = "search" onSubmit = {handleSubmit}>
                    <input
                        type = "search"
                        aria-label={t("header.searchArtworks")}
                        placeholder={t("header.searchPlaceholder")}
                        value = {searchInput}
                        onChange = {(event) => onSearchInputChange(event.target.value)}
                        maxLength = {100}
                        autoComplete = "off"
                        enterKeyHint = "search"
                    />
                    <button className = "primary-button" type = "submit">{t("header.search")}</button>
                </form>
                <nav className = "header-nav" aria-label={t("header.navigation")}>
                    {/* AI-assisted - see AI-USAGE.md #5 */}
                    <NavLink
                        className = "nav-button"
                        to="/community"
                    >
                        {t("nav.community")}
                    </NavLink>
                    <NavLink
                        className = "account-button"
                        to="/account"
                        aria-label={savedCount > 0 ? `${t("nav.account")}, ${t("savedCount", { count: savedCount })}` : t("nav.account")}
                    >
                        <svg width = "24" height = "24" viewBox = "0 0 24 24" fill = "none" stroke = "currentColor" strokeWidth = "1.8" aria-hidden = "true">
                            <circle cx = "12" cy = "8" r = "4" />
                            <path d = "M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                        </svg>
                        {savedCount > 0 && <span className = "saved-count">{savedCount.toLocaleString(i18n.resolvedLanguage)}</span>}
                    </NavLink>
                </nav>
                <select
                    className="header-language"
                    aria-label={t("header.language")}
                    value={i18n.resolvedLanguage}
                    onChange={(event) => void i18n.changeLanguage(event.target.value)}
                >
                    <option value="en" lang="en">English</option>
                    <option value="fr" lang="fr">Français</option>
                </select>
            </div>
        </header>
    );
}

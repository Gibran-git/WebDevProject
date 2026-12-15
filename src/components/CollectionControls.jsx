// AI-assisted - see AI-USAGE.md #4, #13, and #14.
import { useTranslation } from "react-i18next";

/*
  controlled search form + era/category filters + sort.
  search box only hits the API on submit (not every keystroke) 
  b/c of Met rate-limits
*/

// era buckets in chronological order (centuries, not art movements)
const ERAS = ["Medieval", "Renaissance", "Baroque", "18th Century", "19th Century", "Modern", "Unknown"];

// sort options for the collection controls
const SORT_OPTIONS = ["relevance", "title-asc", "title-desc", "artist-asc", "date-asc", "date-desc"];

// filters only list the eras and categories on the current page of results.
// the collection is paged (the met rate-limits us), so filtering and sorting
// only see the loaded page; paginated shows a note saying so
export default function CollectionControls({
    era,
    onEraChange,
    eras,
    movement,
    onMovementChange,
    movements,
    sortKey,
    onSortChange,
    paginated = false,
}) {
    const { t } = useTranslation();
    // chronological order, limited to eras on this page; keep the current choice listed so the select never goes blank
    const eraOptions = ERAS.filter((value) => eras.has(value) || value === era);
    return (
        <div className="collection-controls">
            <div className="collection-filters">
                {/* collection filters section */}
                <div className="control">
                    <label htmlFor="era-filter">{t("filters.era")}</label>
                    {/* era filter dropdown */}
                    <select id="era-filter" value={era} onChange={(event) => onEraChange(event.target.value)}>
                        <option value="All">{t("filters.allEras")}</option>
                        {eraOptions.map((value) => <option key={value} value={value}>{t(`filters.eras.${value}`)}</option>)}
                    </select>
                </div>
                <div className="control">
                    <label htmlFor="movement-filter">{t("filters.category")}</label>
                    {/* category filter dropdown */}
                    <select
                        id="movement-filter"
                        value={movement}
                        onChange={(event) => onMovementChange(event.target.value)}
                    >
                        <option value="All">{t("filters.allCategories")}</option>
                        {movements.map((value) => <option key={value} value={value} lang="en">{value}</option>)}
                    </select>
                </div>
                <div className="control">
                    {/* sort order dropdown */}
                    <label htmlFor="sort-order">{t("filters.sortBy")}</label>
                    <select id="sort-order" value={sortKey} onChange={(event) => onSortChange(event.target.value)}>
                        {SORT_OPTIONS.map((value) => (
                            <option key={value} value={value}>{t(`filters.sort.${value}`)}</option>
                        ))}
                    </select>
                </div>
                {paginated && (
                    <p className="collection-note muted">
                        {t("filters.currentPageOnly")}
                    </p>
                )}
            </div>
        </div>
    );
}

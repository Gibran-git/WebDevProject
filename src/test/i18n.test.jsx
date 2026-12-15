// AI-assisted - see AI-USAGE.md #14.
import { fireEvent, render, screen, within } from "@testing-library/react";
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { MemoryRouter } from "react-router";
import App from "../App.jsx";
import { artworks } from "../data/artworks.js";
import { fetchArtworks, fetchArtworkById, toArtwork } from "../api/met.js";
import i18n from "../i18n.js";
import en from "../locales/en.json";
import fr from "../locales/fr.json";

vi.mock("../api/met.js", async (importOriginal) => ({
    ...await importOriginal(),
    fetchArtworks: vi.fn(),
    fetchArtworkById: vi.fn(),
}));

const artwork = artworks.find((item) => item.id === "met-436535");
const POSTED = new Date(2026, 11, 14, 12).getTime();

function open(path = "/") {
    return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

function flatten(tree, prefix = "") {
    return Object.entries(tree).flatMap(([key, value]) => (
        typeof value === "string" ? [[`${prefix}${key}`, value]] : flatten(value, `${prefix}${key}.`)
    ));
}

beforeEach(async () => {
    vi.resetAllMocks();
    fetchArtworks.mockResolvedValue({ artworks: [artwork], nextCursor: null });
    fetchArtworkById.mockResolvedValue(artwork);
    await i18n.changeLanguage("fr");
});

test("English and French define the same keys and placeholders", () => {
    // French may add plural forms (such as _zero) that English does not need
    const french = new Map(flatten(fr));
    const variables = (text) => [...text.matchAll(/{{\s*(\w+)|<(\w+)\/>/g)].map((match) => match[1] ?? match[2]).sort();
    for (const [key, text] of flatten(en)) {
        expect(french.has(key), key).toBe(true);
        // the collection intro deliberately shortens the museum name to "Met" in French
        if (!text.includes("{{museum}}")) expect(variables(french.get(key)), key).toEqual(variables(text));
    }
});

test("artwork details are in French, with Met text marked as English", async () => {
    localStorage.setItem("threads", JSON.stringify([
        { id: POSTED, artworkId: artwork.id, author: "You", title: "Mon fil", text: "Bonjour", replies: [{ id: POSTED, author: "You", text: "Salut" }] },
    ]));
    open(`/${artwork.id}`);
    const heading = await screen.findByRole("heading", { level: 1, name: artwork.title });

    expect(screen.getByRole("main").hasAttribute("lang")).toBe(false);
    expect(within(heading).getByText(artwork.title).lang).toBe("en");
    expect(screen.getByText(artwork.medium).lang).toBe("en");
    expect(screen.getByRole("button", { name: "Retour à la collection" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Contexte culturel" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Discussion" })).toBeTruthy();
    expect(screen.getByText("Dimensions").tagName).toBe("DT");
    expect(screen.getByText(/Conservée au Met/).textContent).toContain("European Paintings · Paintings");

    // starter threads are written in English; the visitor's own are left in the page language
    expect(screen.getByText("How does the artist show the wind?").lang).toBe("en");
    expect(screen.getByText("Mon fil").lang).toBe("");
    expect(screen.getByText(/Discussion lancée par vous/).textContent).toContain("14 décembre 2026");
    expect(screen.getAllByText("14 décembre 2026")).toHaveLength(2);

    await userEvent.click(screen.getByRole("button", { name: "Afficher en plein écran" }));
    expect(screen.getByRole("button", { name: "Zoom avant" })).toBeTruthy();
    expect(screen.getByLabelText("Niveau de zoom").textContent).toMatch(/^100\s%$/);
});

test("dates follow the selected language, and threads without a date show none", async () => {
    await i18n.changeLanguage("en");
    localStorage.setItem("threads", JSON.stringify([
        { id: POSTED, artworkId: artwork.id, author: "You", title: "Mine", text: "Hello", replies: [] },
    ]));
    const { container } = open(`/${artwork.id}`);
    await screen.findByRole("heading", { level: 1, name: artwork.title });
    expect(screen.getByText("December 14, 2026")).toBeTruthy();
    expect(container.querySelectorAll("time")).toHaveLength(1);
});

test("fallbacks for blank Met fields are translated", async () => {
    fetchArtworkById.mockResolvedValue(toArtwork({ objectID: 999999, primaryImageSmall: "/x.jpg" }));
    open("/met-999999");
    expect(await screen.findByRole("heading", { level: 1, name: "Sans titre" })).toBeTruthy();
    expect(screen.getByText("Technique inconnue")).toBeTruthy();
    expect(screen.getByText("Dimensions non disponibles")).toBeTruthy();
    expect(screen.getByText(/Nationalité inconnue/).textContent).toContain("Dates inconnues");
    expect(document.body.textContent).not.toMatch(/Unknown|Untitled|Undated|unavailable|No additional context/);
    expect(screen.queryByRole("button", { name: /Rechercher des œuvres par/ })).toBeNull();
});

test("community boards are in French", async () => {
    open("/community");
    expect(screen.getByRole("heading", { level: 1, name: "Découvrez ce que les autres enregistrent" })).toBeTruthy();
    expect(screen.getByText("par Laura · 3 œuvres")).toBeTruthy();
    expect(screen.getByText("par Brandon · 1 œuvre")).toBeTruthy();
    expect(screen.getByText("Colour studies").lang).toBe("en");
    expect(screen.getAllByText("Voir le tableau")).toHaveLength(3);
});

test("the account page, its forms and its menus are in French", async () => {
    localStorage.setItem("myBoards", JSON.stringify([
        { id: 123, owner: "You", kind: "Collection", isPublic: false, title: "Mon tableau", artworks: [artwork] },
    ]));
    const user = userEvent.setup();
    open("/account");
    expect(screen.getByRole("heading", { level: 1, name: "Vos tableaux et vos œuvres enregistrées" })).toBeTruthy();
    expect(screen.getByText("Collection · Privé")).toBeTruthy();
    expect(screen.getByText("par vous · 1 œuvre")).toBeTruthy();
    expect(screen.getByText("Mon tableau").lang).toBe("");
    await user.click(screen.getByRole("button", { name: "Publics" }));
    expect(screen.getByText("Aucun tableau public pour l’instant.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tous" }));

    await user.click(screen.getByRole("button", { name: "Options pour ce tableau" }));
    await user.click(screen.getByRole("button", { name: "Supprimer" }));
    expect(screen.getByRole("heading", { name: "Voulez-vous vraiment supprimer ce tableau\u00a0?" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Annuler" }));

    await user.click(screen.getByRole("button", { name: "Créer un tableau" }));
    await user.click(screen.getByRole("button", { name: "Créer le tableau" }));
    expect(screen.getByRole("alert").textContent).toBe("Donnez un titre à votre tableau.");
    // a message already on screen follows the language too
    await user.selectOptions(screen.getByLabelText("Langue"), "en");
    expect(screen.getByRole("alert").textContent).toBe("Please give your board a title");
});

test.each([
    ["/garbage", "Page introuvable"],
    ["/boards/missing", "Tableau introuvable"],
])("%s is not found in French", async (path, title) => {
    open(path);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Retour à la collection" })).toBeTruthy();
    expect(document.title).toBe(`${title} | Exhibito`);
});

test.each([
    ["/garbage", "Page not found"],
    ["/community", "See what everyone is saving"],
])("switching language on %s updates the tab title and keeps focus on the picker", async (path, title) => {
    const user = userEvent.setup();
    open(path);
    const picker = screen.getByLabelText("Langue");
    picker.focus();
    await user.selectOptions(picker, "en");
    expect(document.title).toBe(`${title} | Exhibito`);
    expect(document.activeElement).toBe(picker);
});

test("grid titles and images are marked as English inside the French page", async () => {
    open();
    const link = await screen.findByRole("link", { name: /Découvrir l’œuvre/ });
    expect(within(link).getByText(artwork.title).lang).toBe("en");
    expect(within(link).getByText(artwork.movement).lang).toBe("en");
    const image = within(link).getByRole("img");
    expect(image.alt).toBe(artwork.imageAlt);
    expect(image.lang).toBe("en");
    expect(within(link).getByText("Découvrir l’œuvre").closest("[lang]")).toBe(document.documentElement);
});

test("the header counts saved artworks with plural rules", async () => {
    const user = userEvent.setup();
    open();
    expect(screen.getByRole("link", { name: "Votre compte" })).toBeTruthy();
    await user.click(await screen.findByRole("button", { name: `Enregistrer ${artwork.title}` }));
    expect(screen.getByRole("link", { name: "Votre compte, 1 œuvre enregistrée" })).toBeTruthy();
    expect(i18n.t("savedCount", { count: 2 })).toBe("2 œuvres enregistrées");
    expect(i18n.t("savedCount", { count: 1, lng: "en" })).toBe("1 saved artwork");
});

test("works from 1900 onward are labelled époque contemporaine", async () => {
    fetchArtworks.mockResolvedValue({ artworks: [{ ...artwork, year: 1905, era: "Modern" }], nextCursor: null });
    open();
    await screen.findByText("1 œuvre affichée");
    expect(screen.getByRole("option", { name: "Époque contemporaine" }).value).toBe("Modern");
    expect(screen.queryByRole("option", { name: "Époque moderne" })).toBeNull();
});

// AI-assisted - see AI-USAGE.md #15.
test("the selected language is saved and restored when i18n initializes again", async () => {
    localStorage.removeItem("exhibito-language");
    const user = userEvent.setup();
    const view = open();
    const picker = screen.getByLabelText("Langue");

    await user.selectOptions(picker, "en");
    await user.selectOptions(picker, "fr");

    expect(document.documentElement.lang).toBe("fr");
    expect(localStorage.getItem("exhibito-language")).toBe("fr");

    view.unmount();
    vi.resetModules();
    const reloadedI18n = (await import("../i18n.js")).default;
    expect(reloadedI18n.resolvedLanguage).toBe("fr");
    expect(document.documentElement.lang).toBe("fr");
});

test("missing French translations fall back to English instead of showing the key", async () => {
    const french = { ...fr, detail: { ...fr.detail } };
    delete french.detail.medium;
    const testI18n = createInstance();
    await testI18n.init({
        resources: { en: { translation: en }, fr: { translation: french } },
        lng: "fr",
        fallbackLng: "en",
        initAsync: false,
        interpolation: { escapeValue: false },
    });

    render(
        <I18nextProvider i18n={testI18n}>
            <MemoryRouter initialEntries={[`/${artwork.id}`]}><App /></MemoryRouter>
        </I18nextProvider>,
    );
    await screen.findByRole("heading", { level: 1, name: artwork.title });

    expect(screen.getByText("Medium", { exact: true })).toBeTruthy();
    expect(document.body.textContent).not.toContain("detail.medium");
});

test("a broken artwork image in French has a French message and English artwork labels", async () => {
    open(`/${artwork.id}`);
    await screen.findByRole("heading", { level: 1, name: artwork.title });

    fireEvent.error(screen.getByRole("img", { name: artwork.imageAlt }));
    fireEvent.error(screen.getByRole("img", { name: artwork.imageAlt }));

    const placeholder = screen.getByRole("img", { name: artwork.imageAlt });
    expect(within(placeholder).getByText("Image indisponible").lang).toBe("fr");
    expect(placeholder.lang).toBe("en");
    expect(within(screen.getByRole("heading", { level: 1, name: artwork.title })).getByText(artwork.title).lang).toBe("en");
    expect(screen.getByText(/European Paintings · Paintings/).lang).toBe("en");
});
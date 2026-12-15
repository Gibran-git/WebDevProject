import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import i18n from "../i18n.js";

// AI-assisted - see AI-USAGE.md #13.
afterEach(async () => {
    cleanup();
    await i18n.changeLanguage("en");
    localStorage.clear();
});

// jsdom does not implement the native dialog methods.
HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
};
HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
};

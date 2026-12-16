import { useMetText } from "../hooks/useMetText.js";

// AI-assisted - see AI-USAGE.md #14.
// marks english met text with lang="en" so screen readers don't read it with french pronunciation
export default function MetText({ value }) {
    const text = useMetText()(value);
    // translated fallbacks and plain years like "1884–86" belong to the page language
    if (text !== value || !/\p{L}/u.test(text)) return text;
    return <span lang="en">{text}</span>;
}

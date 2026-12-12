// The search palette lives in components/SearchPalette.jsx.
// Anything (navbar button, hero button) can open it by calling openSearch().
export const OPEN_SEARCH_EVENT = "doccraft:open-search";
export const openSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));

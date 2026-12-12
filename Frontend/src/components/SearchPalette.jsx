import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search, CornerDownLeft } from "lucide-react";
import { TOOLS, getCategory } from "../config/tools";
import { OPEN_SEARCH_EVENT } from "../lib/search";
import ToolIcon from "./ToolIcon";

/** Rank tools for a query: name matches first, then description or category matches. */
function searchTools(query) {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS.filter((t) => t.popular);
  return TOOLS
    .map((tool) => {
      const name = tool.name.toLowerCase();
      const rest = `${tool.desc} ${getCategory(tool.category).label} ${tool.id}`.toLowerCase();
      const score = name.startsWith(q) ? 3 : name.includes(q) ? 2 : rest.includes(q) ? 1 : 0;
      return { tool, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.tool);
}

/** Search box that opens over the page with Ctrl+K (or Cmd+K), or from any search button. */
export default function SearchPalette() {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => searchTools(query), [query]);

  const close = () => { setOpen(false); setQuery(""); setActive(0); };

  // Open with the keyboard shortcut or the custom event.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener(OPEN_SEARCH_EVENT, onOpen); };
  }, []);

  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => { setOpen(false); }, [location.pathname]);

  const go = (tool) => { close(); navigate(`/tool/${tool.id}`); };

  const onKeyDown = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && results[active]) go(results[active]);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 px-4 pt-[12vh]" onMouseDown={close}>
      <div
        role="dialog" aria-modal="true" aria-label="Search tools"
        className="pop-in card w-full max-w-xl overflow-hidden shadow-xl"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={18} className="text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            placeholder="What do you want to do? Try “merge” or “word”"
            aria-label="Search tools"
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 text-xs text-muted">Esc</kbd>
        </div>

        <ul role="listbox" className="max-h-80 overflow-y-auto p-2">
          {!query && <li className="px-3 pb-1 pt-2 text-xs font-medium text-muted">Popular tools</li>}
          {results.map((tool, i) => (
            <li key={tool.id} role="option" aria-selected={i === active}>
              <button
                onClick={() => go(tool)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ${i === active ? "bg-brand-soft" : ""}`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${getCategory(tool.category).tint}`}>
                  <ToolIcon name={tool.icon} size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{tool.name}</span>
                  <span className="block truncate text-sm text-muted">{tool.desc}</span>
                </span>
                {i === active && <CornerDownLeft size={16} className="text-brand" aria-hidden="true" />}
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-muted">
              No tool for “{query}”. Try a file type such as “pdf”, “jpg” or “word”.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

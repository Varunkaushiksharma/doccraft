import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { CATEGORIES, TOOLS } from "../config/tools";
import ToolIcon from "./ToolIcon";

/** The "Tools" button in the navbar and the panel of all tools under it. */
export default function ToolsMenu() {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location.pathname]);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => { if (!wrapperRef.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={wrapperRef}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium hover:bg-page"
      >
        All tools
        <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        // Positioned against the sticky header, so the panel spans the full width.
        <div className="pop-in absolute inset-x-0 top-full max-h-[80vh] overflow-y-auto border-b border-line bg-surface shadow-lg">
          <div className="mx-auto grid max-w-7xl gap-x-6 gap-y-6 px-4 py-6 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((category) => (
              <div key={category.id}>
                <p className="mb-2 text-sm font-semibold">{category.label}</p>
                <ul>
                  {TOOLS.filter((t) => t.category === category.id).map((tool) => (
                    <li key={tool.id}>
                      <Link to={`/tool/${tool.id}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-page">
                        <span className={`flex h-7 w-7 items-center justify-center rounded-md ${category.tint}`}>
                          <ToolIcon name={tool.icon} size={15} />
                        </span>
                        {tool.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

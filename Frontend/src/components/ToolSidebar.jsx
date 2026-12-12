import { Link } from "react-router-dom";
import { CATEGORIES, TOOLS } from "../config/tools";
import ToolIcon from "./ToolIcon";

/** Every tool, grouped, so people can jump to another tool without going back. */
export default function ToolSidebar({ currentId }) {
  return (
    <nav aria-label="All tools" className="hidden lg:block">
      <div className="sticky top-20 max-h-[calc(100vh-6rem)] thin-scroll space-y-4 overflow-y-auto pr-2">
        {CATEGORIES.map((category) => (
          <div key={category.id}>
            <p className="mb-1.5 px-2 text-xs font-semibold text-muted">{category.label}</p>
            <ul>
              {TOOLS.filter((t) => t.category === category.id).map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={`/tool/${tool.id}`}
                    aria-current={tool.id === currentId ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-lg px-2 py-1 text-sm ${
                      tool.id === currentId ? "bg-brand-soft font-semibold text-brand" : "hover:bg-surface"
                    }`}
                  >
                    <ToolIcon name={tool.icon} size={16} />
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

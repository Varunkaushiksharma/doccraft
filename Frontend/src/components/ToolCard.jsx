import { Link } from "react-router-dom";
import { getCategory } from "../config/tools";
import ToolIcon from "./ToolIcon";

export default function ToolCard({ tool }) {
  const category = getCategory(tool.category);
  return (
    <Link
      to={`/tool/${tool.id}`}
      className="card group flex items-start gap-3 p-4 transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${category.tint}`}>
        <ToolIcon name={tool.icon} />
      </span>
      <span>
        <span className="block font-semibold group-hover:text-brand">{tool.name}</span>
        <span className="block text-sm text-muted">{tool.desc}</span>
      </span>
    </Link>
  );
}

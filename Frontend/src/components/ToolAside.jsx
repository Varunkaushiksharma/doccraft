import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { TOOLS, getCategory } from "../config/tools";
import ToolIcon from "./ToolIcon";

/** Right-hand column of a tool page: short instructions, a privacy note and related tools. */
export default function ToolAside({ tool }) {
  const related = TOOLS.filter((t) => t.category === tool.category && t.id !== tool.id).slice(0, 4);
  const types = tool.accept.split(",").join(" ");

  const steps = [
    `Add your ${types} file${tool.multi ? "s" : ""}.`,
    tool.options ? "Check the preview and fill in the options." : "Check the preview.",
    `Press “${tool.action ?? `Convert to ${tool.to}`}”. The result downloads on its own.`,
  ];

  return (
    <aside aria-label="About this tool" className="hidden xl:block">
      <div className="sticky top-20 space-y-4">
        <div className="card p-4">
          <h2 className="font-semibold">How to use it</h2>
          <ol className="mt-3 space-y-3">
            {steps.map((text, i) => (
              <li key={text} className="flex gap-3 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                  {i + 1}
                </span>
                <span className="text-muted">{text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="card flex gap-3 p-4">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
          <p className="text-sm text-muted">
            <span className="font-semibold text-ink">Your file stays private.</span>{" "}
            It is deleted from our server after 1 hour.
          </p>
        </div>

        {related.length > 0 && (
          <div className="card p-4">
            <h2 className="font-semibold">Related tools</h2>
            <ul className="mt-2">
              {related.map((t) => (
                <li key={t.id}>
                  <Link to={`/tool/${t.id}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-page hover:text-brand">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-md ${getCategory(t.category).tint}`}>
                      <ToolIcon name={t.icon} size={15} />
                    </span>
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}

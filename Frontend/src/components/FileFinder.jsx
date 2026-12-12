import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, ArrowRight, X } from "lucide-react";
import { TOOLS, getCategory } from "../config/tools";
import ToolIcon from "./ToolIcon";

const MAX_MB = 10;

/**
 * "Have a file? Drop it here." Looks at the file type and offers the tools that can open it.
 * Picking a tool opens it with the file already added.
 */
export default function FileFinder() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);

  const extension = file ? "." + file.name.split(".").pop().toLowerCase() : "";
  // Tools that can open this file type, popular ones first.
  const matches = file
    ? TOOLS.filter((t) => t.accept.split(",").includes(extension)).sort((a, b) => Boolean(b.popular) - Boolean(a.popular))
    : [];
  const tooBig = file && file.size > MAX_MB * 1024 * 1024;

  const pick = (list) => list[0] && setFile(list[0]);

  if (!file) {
    return (
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files); }}
        className={`flex min-h-64 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand
          ${dragging ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-brand hover:bg-brand-soft"}`}
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
          <UploadCloud size={28} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <span className="text-lg font-semibold">Drop a file here</span>
        <span className="btn-primary">Choose a file</span>
        <input type="file" className="sr-only" onChange={(e) => pick(e.target.files)} />
      </label>
    );
  }

  return (
    <div className="card min-h-64 p-5">
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1 truncate font-semibold">{file.name}</p>
        <button onClick={() => setFile(null)} aria-label="Choose a different file" className="rounded p-1 text-muted hover:bg-page hover:text-ink">
          <X size={18} />
        </button>
      </div>

      {tooBig ? (
        <p role="alert" className="mt-4 text-sm text-danger">This file is larger than {MAX_MB} MB. Try a smaller one.</p>
      ) : matches.length === 0 ? (
        <p className="mt-4 text-sm text-muted">
          We don't have tools for {extension} files yet. DocCraft works with PDF, Word and image files.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">What do you want to do with it?</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {matches.map((tool) => (
              <li key={tool.id}>
                <button
                  onClick={() => navigate(`/tool/${tool.id}`, { state: { files: [file] } })}
                  className="flex w-full items-center gap-2.5 rounded-lg border border-line px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-brand hover:bg-brand-soft"
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${getCategory(tool.category).tint}`}>
                    <ToolIcon name={tool.icon} size={15} />
                  </span>
                  <span className="flex-1">{tool.name}</span>
                  <ArrowRight size={14} className="text-muted" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

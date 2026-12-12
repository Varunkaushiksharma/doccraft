import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { CheckCircle2, ChevronRight, Download, FileIcon, Loader2, X } from "lucide-react";
import { getTool, getCategory, defaultOptionValues } from "../config/tools";
import { useConversion } from "../hooks/useConversion";
import { downloadBlob } from "../lib/api";
import { validateOptions } from "../lib/validateOptions";
import Dropzone from "../components/Dropzone";
import FilePreview from "../components/FilePreview";
import ToolOptions from "../components/ToolOptions";
import ToolAside from "../components/ToolAside";
import ToolSidebar from "../components/ToolSidebar";
import ToolIcon from "../components/ToolIcon";
import NotFound from "./NotFound";

const formatSize = (bytes) =>
  bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;

export default function ToolPage() {
  const { toolId } = useParams();
  const tool = getTool(toolId);
  // key makes React start with fresh state when the user switches to another tool
  return tool ? <ToolView key={tool.id} tool={tool} /> : <NotFound />;
}

function ToolView({ tool }) {
  const category = getCategory(tool.category);
  const location = useLocation();
  const conversion = useConversion(tool, location.state?.files ?? []);
  const { files, status, progress, error, result } = conversion;

  const [values, setValues] = useState(() => defaultOptionValues(tool));
  const [formError, setFormError] = useState("");
  const [selected, setSelected] = useState(0); // which file is shown in the preview

  const busy = status === "uploading" || status === "converting";
  const current = Math.min(selected, files.length - 1);
  const needsMoreFiles = tool.multi && files.length < 2;

  const handleConvert = () => {
    const problem = validateOptions(tool.options, values);
    setFormError(problem);
    if (problem) return;
    conversion.convert(tool.endpoint?.(values) ?? tool.id, tool.toParams?.(values) ?? values);
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_280px]">
      <Helmet>
        <title>{tool.name} – Free Online | DocCraft</title>
        <meta name="description" content={`${tool.desc} Free, no sign-up.`} />
      </Helmet>

      <ToolSidebar currentId={tool.id} />

      <div>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted">
          <Link to="/tools" className="hover:text-ink">All tools</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span>{category.label}</span>
        </nav>

        <div className="mt-3 flex items-center gap-3">
          <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${category.tint}`}>
            <ToolIcon name={tool.icon} size={22} />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{tool.name}</h1>
            <p className="text-muted">{tool.desc}</p>
          </div>
        </div>

        <section className="card mt-5 p-4 sm:p-5" aria-live="polite">
          {status === "done" ? (
            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_320px]">
              <ResultPreview result={result} />
              <div className="flex flex-col justify-center">
                <CheckCircle2 size={36} className="text-ok" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-semibold">Your file is ready</h2>
                <p className="mt-1 break-all text-sm text-muted">{result.filename}</p>
                <button className="btn-primary mt-5" onClick={() => downloadBlob(result.blob, result.filename)}>
                  <Download size={16} aria-hidden="true" /> Download again
                </button>
                <button className="btn-secondary mt-2" onClick={conversion.reset}>Convert another file</button>
              </div>
            </div>
          ) : files.length === 0 ? (
            <Dropzone accept={tool.accept} multi={tool.multi} onAdd={conversion.addFiles} />
          ) : (
            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_320px]">
              <div className="min-h-96 md:h-[30rem]">
                <FilePreview file={files[current]} />
              </div>

              <div className="flex flex-col">
                <ul className="space-y-2">
                  {files.map((file, i) => (
                    <li
                      key={`${file.name}-${i}`}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${i === current && files.length > 1 ? "border-brand bg-brand-soft" : "border-line"}`}
                    >
                      <FileIcon size={16} className="shrink-0 text-muted" aria-hidden="true" />
                      <button onClick={() => setSelected(i)} className="min-w-0 flex-1 text-left" aria-label={`Preview ${file.name}`}>
                        <span className="block truncate text-sm font-medium">{file.name}</span>
                        <span className="block text-xs text-muted">{formatSize(file.size)}</span>
                      </button>
                      <button
                        onClick={() => conversion.removeFile(i)} disabled={busy}
                        aria-label={`Remove ${file.name}`}
                        className="rounded p-1 text-muted hover:bg-page hover:text-ink"
                      >
                        <X size={16} />
                      </button>
                    </li>
                  ))}
                </ul>

                {tool.multi && (
                  <div className="mt-2">
                    <Dropzone compact accept={tool.accept} multi onAdd={conversion.addFiles} />
                  </div>
                )}

                {tool.options && (
                  <ToolOptions
                    fields={tool.options}
                    values={values}
                    onChange={(name, value) => setValues((v) => ({ ...v, [name]: value }))}
                  />
                )}

                <div className="mt-auto pt-5">
                  {(formError || error) && (
                    <p role="alert" className="mb-3 rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
                      {formError || error}
                    </p>
                  )}

                  {busy && (
                    <div className="mb-3">
                      <div className="h-2 overflow-hidden rounded-full bg-page">
                        <div
                          className={`h-full bg-brand transition-all ${status === "converting" ? "animate-pulse" : ""}`}
                          style={{ width: status === "converting" ? "100%" : `${progress}%` }}
                        />
                      </div>
                      <p className="mt-2 text-sm text-muted">
                        {status === "uploading" ? `Uploading… ${progress}%` : "Converting… usually a few seconds."}
                      </p>
                    </div>
                  )}

                  <button className="btn-primary w-full py-3" disabled={busy || needsMoreFiles} onClick={handleConvert}>
                    {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                    {busy ? "Working…" : status === "error" ? "Try again" : tool.action ?? `Convert to ${tool.to}`}
                  </button>
                  {needsMoreFiles && <p className="mt-2 text-center text-sm text-muted">Add at least one more file.</p>}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      <ToolAside tool={tool} />
    </div>
  );
}

/** Previews the result when it is an image or PDF; otherwise shows a plain done tile. */
function ResultPreview({ result }) {
  const previewable = result.blob.type.startsWith("image/") || result.blob.type === "application/pdf";
  return (
    <div className="min-h-72 md:h-[26rem]">
      {previewable ? (
        <FilePreview file={result.blob} name={result.filename} />
      ) : (
        <div className="flex h-full items-center justify-center rounded-lg border border-line bg-page p-6 text-center">
          <p className="text-muted">Your file downloaded. Open it from your downloads folder.</p>
        </div>
      )}
    </div>
  );
}

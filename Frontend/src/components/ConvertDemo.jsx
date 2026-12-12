import { ArrowRight, CheckCircle2, FileText } from "lucide-react";

/** Looping picture of a conversion for the landing page. All motion is CSS (see index.css). */
export default function ConvertDemo() {
  return (
    <div className="card mx-auto w-full max-w-md p-5 shadow-sm" aria-hidden="true">
      <div className="flex items-center gap-3">
        <FileTile name="Resume.docx" meta="58 KB" tint="bg-blue-50 text-blue-700" />
        <ArrowRight size={20} className="shrink-0 text-muted" />
        <div className="relative flex-1">
          {/* empty slot that the result fades into */}
          <div className="demo-hide rounded-lg border-2 border-dashed border-line px-3 py-[19px] text-center text-sm text-muted">
            PDF
          </div>
          <div className="demo-show absolute inset-0">
            <FileTile name="Resume.pdf" meta="61 KB" tint="bg-rose-50 text-rose-700" />
          </div>
        </div>
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-page">
        <div className="demo-fill h-full rounded-full bg-brand" />
      </div>

      <div className="relative mt-3 h-5 text-sm">
        <p className="demo-hide absolute text-muted">Converting…</p>
        <p className="demo-show absolute flex items-center gap-1.5 font-medium text-ok">
          <CheckCircle2 size={16} /> Done. Your download has started.
        </p>
      </div>
    </div>
  );
}

function FileTile({ name, meta, tint }) {
  return (
    <div className="flex flex-1 items-center gap-2.5 rounded-lg border border-line bg-surface p-2.5">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${tint}`}>
        <FileText size={18} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{name}</span>
        <span className="block text-xs text-muted">{meta}</span>
      </span>
    </div>
  );
}

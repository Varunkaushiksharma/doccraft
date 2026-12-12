import { useState } from "react";
import { UploadCloud, Plus } from "lucide-react";

const MAX_MB = 10; // keep in sync with spring.servlet.multipart.max-file-size

/**
 * Drag-and-drop or click to choose files. Checks type and size before passing them on.
 * Props: accept (".pdf,.docx"), multi, compact (small "add more" version), onAdd(files)
 */
export default function Dropzone({ accept, multi, compact = false, onAdd }) {
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState("");

  const allowed = accept.split(",");

  const handleFiles = (list) => {
    const good = [];
    let message = "";
    for (const file of Array.from(list)) {
      const ext = "." + file.name.split(".").pop().toLowerCase();
      if (!allowed.includes(ext)) message = `${file.name} is not supported. Use ${allowed.join(", ")}.`;
      else if (file.size > MAX_MB * 1024 * 1024) message = `${file.name} is larger than ${MAX_MB} MB.`;
      else good.push(file);
    }
    setProblem(message);
    if (good.length) onAdd(good);
  };

  return (
    <div>
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        className={`flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed text-center transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand
          ${compact ? "flex-row gap-2 px-4 py-3" : "min-h-[30rem] flex-col gap-3 px-6 py-12"}
          ${dragging ? "border-brand bg-brand-soft" : "border-line bg-page hover:border-brand hover:bg-brand-soft"}`}
      >
        {compact ? (
          <>
            <Plus size={18} className="text-brand" aria-hidden="true" />
            <span className="text-sm font-medium">Add more files</span>
          </>
        ) : (
          <>
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
              <UploadCloud size={28} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold">{multi ? "Drop your files here" : "Drop your file here"}</span>
            <span className="btn-primary">Choose {multi ? "files" : "a file"}</span>
            <span className="text-sm text-muted">{allowed.join(" ")} · up to {MAX_MB} MB</span>
          </>
        )}
        <input
          type="file" accept={accept} multiple={multi} className="sr-only"
          onChange={(e) => { handleFiles(e.target.files); e.target.value = ""; }}
        />
      </label>
      {problem && <p role="alert" className="mt-2 text-sm text-danger">{problem}</p>}
    </div>
  );
}

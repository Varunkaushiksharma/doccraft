import { useEffect, useState } from "react";
import { FileText } from "lucide-react";

/**
 * Shows what a file looks like: images and PDFs in full, other files as an icon.
 * Works for a File (chosen by the user) and a Blob (a conversion result).
 */
export default function FilePreview({ file, name }) {
  const [url, setUrl] = useState("");

  // Make a temporary address for the file, and free it when the file changes.
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const label = name ?? file.name ?? "file";
  const isImage = file.type.startsWith("image/");
  const isPdf = file.type === "application/pdf" || label.toLowerCase().endsWith(".pdf");

  return (
    <div className="h-full min-h-72 overflow-hidden rounded-lg border border-line bg-page">
      {isImage && url && (
        <img src={url} alt={`Preview of ${label}`} className="h-full w-full object-contain" />
      )}
      {isPdf && url && (
        <iframe src={`${url}#toolbar=0&navpanes=0`} title={`Preview of ${label}`} className="h-full min-h-96 w-full" />
      )}
      {!isImage && !isPdf && (
        <div className="flex h-full min-h-72 flex-col items-center justify-center gap-2 p-6 text-center">
          <FileText size={40} className="text-muted" strokeWidth={1.5} aria-hidden="true" />
          <p className="max-w-full truncate font-medium">{label}</p>
          <p className="text-sm text-muted">No preview for this file type.</p>
        </div>
      )}
    </div>
  );
}

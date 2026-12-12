import { useState } from "react";
import { convertFile, downloadBlob, errorMessage } from "../lib/api";

/**
 * Holds everything about one conversion: chosen files, progress and result.
 *
 * initialFiles: files already chosen (the landing page hands one over).
 *
 * status: "idle" -> "uploading" -> "converting" -> "done" | "error"
 */
export function useConversion(tool, initialFiles = []) {
  const [files, setFiles] = useState(initialFiles);
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { blob, filename }

  const addFiles = (newFiles) => {
    setFiles((current) => (tool.multi ? [...current, ...newFiles] : [newFiles[0]]));
    setStatus("idle");
    setError("");
  };

  const removeFile = (index) => setFiles((current) => current.filter((_, i) => i !== index));

  const reset = () => {
    setFiles([]);
    setStatus("idle");
    setProgress(0);
    setError("");
    setResult(null);
  };

  /** endpoint and params come from the tool options (see config/tools.js). */
  const convert = async (endpoint = tool.id, params = {}) => {
    setError("");
    setProgress(0);
    setStatus("uploading");
    try {
      const { blob, filename } = await convertFile(
        endpoint,
        tool.multi ? files : files[0],
        params,
        (percent) => {
          setProgress(percent);
          if (percent === 100) setStatus("converting");
        }
      );
      const name = filename || `converted-${files[0].name}`;
      setResult({ blob, filename: name });
      setStatus("done");
      downloadBlob(blob, name);
    } catch (err) {
      setError(await errorMessage(err, "Conversion failed. Please try again."));
      setStatus("error");
    }
  };

  return { files, status, progress, error, result, addFiles, removeFile, reset, convert };
}

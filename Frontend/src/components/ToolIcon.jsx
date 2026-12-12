import {
  FileText, Image, FileSpreadsheet, Merge, Scissors, RotateCw, FileArchive, Lock, LockOpen, File, FileType, Trash2, Hash, Stamp,
} from "lucide-react";

// Add an icon here, then use its key as `icon` in config/tools.js.
const ICONS = {
  "file-text": FileText,
  image: Image,
  sheet: FileSpreadsheet,
  merge: Merge,
  scissors: Scissors,
  rotate: RotateCw,
  archive: FileArchive,
  lock: Lock,
  unlock: LockOpen,
  type: FileType,
  trash: Trash2,
  hash: Hash,
  stamp: Stamp,
};

export default function ToolIcon({ name, size = 20 }) {
  const Icon = ICONS[name] ?? File;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" />;
}

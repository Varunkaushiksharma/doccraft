/**
 * Every tool in DocCraft is described here. This is the ONLY file you need
 * to edit on the frontend to add a tool (the backend needs a matching endpoint).
 *
 * Fields:
 *   id        URL slug AND backend endpoint:  POST /api/convert/<id>
 *   name      Shown on cards and as the page title
 *   desc      One plain sentence about what the tool does
 *   category  One of CATEGORIES above
 *   popular   (optional) true to show it on the landing page
 *   icon      Name of a lucide icon (see ICONS in components/ToolIcon.jsx)
 *   accept    File types allowed, e.g. ".pdf"
 *   to        Output format shown on the button ("Convert to PDF")
 *   action    (optional) button text instead of "Convert to <to>", e.g. "Merge PDFs"
 *   multi     (optional) true if the tool takes several files
 *   options   (optional) extra inputs shown before converting, see ToolOptions.jsx
 *   endpoint  (optional) function(values) -> endpoint id, when the endpoint depends on options
 *   toParams  (optional) function(values) -> object sent to the backend (default: all values)
 */

export const CATEGORIES = [
  { id: "convert",  label: "Documents", tint: "bg-blue-50 text-blue-700" },
  { id: "image",    label: "Images",    tint: "bg-emerald-50 text-emerald-700" },
  { id: "organize", label: "Organize",  tint: "bg-violet-50 text-violet-700" },
  { id: "edit",     label: "Edit",      tint: "bg-amber-50 text-amber-700" },
  { id: "optimize", label: "Compress",  tint: "bg-cyan-50 text-cyan-700" },
  { id: "security", label: "Security",  tint: "bg-rose-50 text-rose-700" },
];

export const getCategory = (id) => CATEGORIES.find((c) => c.id === id);

export const TOOLS = [
  {
    id: "pdf-to-word",
    name: "PDF to Word",
    desc: "Turn a PDF into an editable Word document.",
    category: "convert",
    popular: true,
    icon: "file-text",
    accept: ".pdf",
    to: "Word",
  },
  {
    id: "word-to-pdf",
    name: "Word to PDF",
    desc: "Turn a Word document into a PDF that looks the same everywhere.",
    category: "convert",
    popular: true,
    icon: "file-text",
    accept: ".docx,.doc",
    to: "PDF",
  },
  {
    id: "pdf-to-jpg",
    name: "PDF to JPG",
    desc: "Save the first page of a PDF as a JPG image.",
    category: "image",
    popular: true,
    icon: "image",
    accept: ".pdf",
    to: "JPG",
  },
  {
    id: "jpg-to-pdf",
    name: "JPG to PDF",
    desc: "Put a JPG or PNG image into a PDF.",
    category: "image",
    icon: "image",
    accept: ".jpg,.jpeg,.png",
    to: "PDF",
  },
  {
    id: "pdf-to-excel",
    name: "PDF to Excel",
    desc: "Pull tables out of a PDF into a spreadsheet.",
    category: "convert",
    icon: "sheet",
    accept: ".pdf",
    to: "Excel",
  },
  {
    id: "merge-pdf",
    name: "Merge PDF",
    desc: "Combine several PDFs into one file, in the order you add them.",
    category: "organize",
    popular: true,
    icon: "merge",
    accept: ".pdf",
    to: "PDF",
    action: "Merge PDFs",
    multi: true,
  },
  {
    id: "split-pdf",
    name: "Split PDF",
    desc: "Split a PDF into single pages, or cut out a page range.",
    category: "organize",
    popular: true,
    icon: "scissors",
    accept: ".pdf",
    to: "PDF",
    action: "Split PDF",
    options: [
      {
        name: "mode",
        label: "What do you want to split?",
        type: "choice",
        default: "all-pages",
        choices: [
          { value: "all-pages", label: "Every page" },
          { value: "range", label: "A page range" },
        ],
        hint: "Every page gives you a ZIP with one PDF per page.",
      },
      { name: "startPage", label: "From page", type: "number", min: 1, showIf: { mode: "range" }, required: true },
      { name: "endPage", label: "To page", type: "number", min: 1, showIf: { mode: "range" }, required: true },
    ],
    // The backend has a separate endpoint for page ranges.
    endpoint: (v) => (v.mode === "range" ? "split-pdf-range" : "split-pdf"),
    toParams: (v) => (v.mode === "range" ? { startPage: v.startPage, endPage: v.endPage } : {}),
  },
  {
    id: "rotate-pdf",
    name: "Rotate PDF",
    desc: "Turn pages sideways or upside down.",
    category: "organize",
    icon: "rotate",
    accept: ".pdf",
    to: "PDF",
    action: "Rotate PDF",
    options: [
      {
        name: "degrees",
        label: "Rotate by",
        type: "choice",
        default: "90",
        choices: [
          { value: "90", label: "90° right" },
          { value: "180", label: "180°" },
          { value: "270", label: "90° left" },
        ],
      },
      {
        name: "pageMode",
        label: "Which pages?",
        type: "choice",
        default: "all",
        choices: [
          { value: "all", label: "All pages" },
          { value: "specific", label: "Specific pages" },
        ],
      },
      {
        name: "pageTarget",
        label: "Page numbers",
        type: "text",
        placeholder: "For example: 1,3,5",
        showIf: { pageMode: "specific" },
        required: true,
      },
    ],
    toParams: (v) => ({ degrees: v.degrees, pageTarget: v.pageMode === "all" ? "all" : v.pageTarget }),
  },
  {
    id: "compress-pdf",
    name: "Compress PDF",
    desc: "Make a PDF smaller so it is easier to email or upload.",
    category: "optimize",
    popular: true,
    icon: "archive",
    accept: ".pdf",
    to: "PDF",
    action: "Compress PDF",
  },
  {
    id: "protect-pdf",
    name: "Protect PDF",
    desc: "Lock a PDF with a password.",
    category: "security",
    icon: "lock",
    accept: ".pdf",
    to: "PDF",
    action: "Protect PDF",
    options: [
      {
        name: "userPassword",
        label: "Password to open the file",
        type: "password",
        required: true,
        minLength: 4,
      },
      {
        name: "ownerPassword",
        label: "Password to allow editing (optional)",
        type: "password",
        hint: "Leave empty and we will generate one for you.",
      },
    ],
  },
  {
    id: "unlock-pdf",
    name: "Unlock PDF",
    desc: "Remove the password from a PDF you own.",
    category: "security",
    icon: "unlock",
    accept: ".pdf",
    to: "PDF",
    action: "Unlock PDF",
    options: [
      {
        name: "password",
        label: "Current password",
        type: "password",
        hint: "Leave empty if the file only restricts editing or printing.",
      },
    ],
  },
  {
    id: "pdf-to-text",
    name: "PDF to Text",
    desc: "Copy all the text out of a PDF into a .txt file.",
    category: "convert",
    icon: "type",
    accept: ".pdf",
    to: "Text",
  },
  {
    id: "pdf-to-png",
    name: "PDF to PNG",
    desc: "Save the first page of a PDF as a sharp PNG image.",
    category: "image",
    icon: "image",
    accept: ".pdf",
    to: "PNG",
  },
  {
    id: "image-to-jpg",
    name: "PNG to JPG",
    desc: "Turn a PNG, GIF or BMP image into a smaller JPG.",
    category: "image",
    icon: "image",
    accept: ".png,.gif,.bmp",
    to: "JPG",
  },
  {
    id: "image-to-png",
    name: "JPG to PNG",
    desc: "Turn a JPG, GIF or BMP image into a PNG.",
    category: "image",
    icon: "image",
    accept: ".jpg,.jpeg,.gif,.bmp",
    to: "PNG",
  },
  {
    id: "delete-pages",
    name: "Delete PDF pages",
    desc: "Remove the pages you don't need.",
    category: "organize",
    icon: "trash",
    accept: ".pdf",
    to: "PDF",
    action: "Delete pages",
    options: [
      {
        name: "pages",
        label: "Pages to delete",
        type: "text",
        placeholder: "For example: 2,4-6",
        hint: "Use commas for single pages and a dash for ranges.",
        required: true,
      },
    ],
  },
  {
    id: "add-page-numbers",
    name: "Add page numbers",
    desc: "Number every page at the bottom, like 1 / 10.",
    category: "edit",
    icon: "hash",
    accept: ".pdf",
    to: "PDF",
    action: "Add page numbers",
  },
  {
    id: "watermark-pdf",
    name: "Add watermark",
    desc: "Stamp text such as CONFIDENTIAL across every page.",
    category: "edit",
    icon: "stamp",
    accept: ".pdf",
    to: "PDF",
    action: "Add watermark",
    options: [
      { name: "text", label: "Watermark text", type: "text", placeholder: "CONFIDENTIAL", required: true },
    ],
  },
  {
    id: "compress-image",
    name: "Compress image",
    desc: "Shrink a JPG or PNG so it uploads and loads faster.",
    category: "optimize",
    icon: "archive",
    accept: ".jpg,.jpeg,.png",
    to: "JPG",
    action: "Compress image",
    options: [
      {
        name: "quality",
        label: "Quality",
        type: "choice",
        default: "70",
        choices: [
          { value: "85", label: "High" },
          { value: "70", label: "Balanced" },
          { value: "45", label: "Smallest file" },
        ],
      },
    ],
  },
];

export const getTool = (id) => TOOLS.find((t) => t.id === id);

/** Default value of every option, e.g. { mode: "all-pages", startPage: "" } */
export const defaultOptionValues = (tool) =>
  Object.fromEntries((tool.options ?? []).map((o) => [o.name, o.default ?? ""]));

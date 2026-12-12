# DocCraft Frontend

React 19 + Vite + Tailwind 4. Light, flat design. Talks to the Spring Boot backend in `../Backend`.

## Run it

```bash
npm install
echo 'VITE_API_URL=http://localhost:8080/api' > .env.local   # points to your local backend
npm run dev                                                   # http://localhost:5173
```

In production (Vercel) set `VITE_API_URL` to the Render backend URL, ending in `/api`.

## How it works

1. `/` is the landing page: what DocCraft does, popular tools, how it works.
2. `/tools` lists every tool by category. The navbar "All tools" menu and the Ctrl+K search (works anywhere) list them too, all from `src/config/tools.js`.
3. A tool page (`/tool/<id>`) shows a preview of the chosen file next to the options. Press Convert.
4. The file is sent to `POST /api/convert/<id>`; the result comes back, downloads, and is previewed when it is an image or PDF.

## Folder map

```
src/
├── config/tools.js        ← every tool is defined here (the file you edit most)
├── pages/                 ← one file per screen
│   ├── HomePage.jsx         landing page
│   ├── ToolsPage.jsx        all tools grouped by category
│   ├── ToolPage.jsx         upload → options → convert → download
│   ├── HistoryPage.jsx      past conversions (logged-in users)
│   ├── AuthPage.jsx         login and register (one form, two modes)
│   └── NotFound.jsx
├── components/            ← small reusable pieces
│   ├── Dropzone.jsx         drag & drop + file type/size checks
│   ├── FilePreview.jsx      shows images and PDFs (input and result)
│   ├── SearchPalette.jsx    Ctrl+K search over all tools
│   ├── ToolsMenu.jsx        the "All tools" dropdown in the navbar
│   ├── ToolSidebar.jsx      tool list beside every tool page
│   ├── ConvertDemo.jsx      the looping demo on the landing page
│   ├── ToolOptions.jsx      draws a tool's extra inputs from config
│   ├── ToolCard.jsx, ToolIcon.jsx, Header.jsx, Footer.jsx
├── hooks/useConversion.js ← state of one conversion (files, progress, result, error)
├── lib/api.js             ← all backend calls in one place
├── lib/validateOptions.js ← checks option values before sending
├── context/AuthContext.jsx← who is logged in
└── index.css              ← design tokens (colors, font) and button/input styles
```

## Add a new tool

1. **Backend:** add `POST /api/convert/<id>` in `ConversionController.java` that returns the file.
2. **Frontend:** add one object to `TOOLS` in `src/config/tools.js`:

```js
{
  id: "png-to-jpg",              // URL and backend endpoint
  name: "PNG to JPG",
  desc: "Convert a PNG image to JPG.",
  category: "convert",
  icon: "image",                 // a key from ToolIcon.jsx
  accept: ".png",
  to: "JPG",
  popular: true,                 // optional: show on the landing page
  action: "Convert image",       // optional: button text
}
```

That is all: the card, page, upload, progress, download and SEO title appear automatically.
Need extra inputs (password, page range)? Add an `options` list; see Split PDF in `tools.js`.

### Tool ideas that fit this design

PowerPoint/Excel to PDF, reorder pages, extract specific pages, resize image,
OCR for scanned PDFs, HTML to PDF, flatten/sign PDF, WebP support.

## Change the look

Colors and font are tokens at the top of `src/index.css` (`@theme`). Buttons and inputs
(`btn-primary`, `btn-secondary`, `input`, `card`) are defined right below them.

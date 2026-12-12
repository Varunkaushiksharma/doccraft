import { Helmet } from "react-helmet-async";
import { CATEGORIES, TOOLS } from "../config/tools";
import { openSearch } from "../lib/search";
import { Search } from "lucide-react";
import ToolCard from "../components/ToolCard";

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Helmet>
        <title>All tools | DocCraft</title>
        <meta name="description" content="All DocCraft tools for PDFs, Word files and images. Free and no sign-up." />
      </Helmet>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All tools</h1>
          <p className="mt-1 text-muted">{TOOLS.length} tools for PDFs, Word files and images.</p>
        </div>
        <button onClick={openSearch} className="btn-secondary">
          <Search size={16} aria-hidden="true" /> Search tools
        </button>
      </div>

      {CATEGORIES.map((category) => (
        <section key={category.id} className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">{category.label}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.filter((t) => t.category === category.id).map((tool) => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

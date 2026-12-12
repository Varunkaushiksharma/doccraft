import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Search, ShieldCheck, Zap, UserRoundX, Gift, ArrowRight, ChevronDown } from "lucide-react";
import { CATEGORIES, TOOLS } from "../config/tools";
import { openSearch } from "../lib/search";
import ToolCard from "../components/ToolCard";
import ToolIcon from "../components/ToolIcon";
import ConvertDemo from "../components/ConvertDemo";
import FileFinder from "../components/FileFinder";
import Reveal from "../components/Reveal";

const FACTS = [
  { icon: Gift, text: "Free to use" },
  { icon: UserRoundX, text: "No account needed" },
  { icon: Zap, text: "Ready in seconds" },
  { icon: ShieldCheck, text: "Files deleted after 1 hour" },
];

const STEPS = [
  { title: "Choose a tool", text: "Search or browse. There are tools for PDFs, images and Word files." },
  { title: "Add your file", text: "Drag it in or pick it from your device. You see a preview first." },
  { title: "Download the result", text: "It downloads automatically when it is ready." },
];

const FAQ = [
  { q: "Is DocCraft really free?", a: "Yes. Every tool is free and you do not need an account. An account only adds a history of your conversions." },
  { q: "Are my files safe?", a: "Your file is processed on our server and deleted after 1 hour. We never share it or look through it." },
  { q: "How big can my file be?", a: "Up to 10 MB per file." },
  { q: "Which files can I use?", a: "PDF, Word (.docx), and images (JPG, PNG, GIF, BMP). Scanned PDFs can't be turned into text yet." },
];

export default function HomePage() {
  const popular = TOOLS.filter((t) => t.popular);

  return (
    <>
      <Helmet>
        <title>DocCraft – Free PDF, Word and image tools</title>
        <meta name="description" content="Convert, merge, split, compress and protect PDFs and images online. Free, fast, no sign-up." />
      </Helmet>

      {/* 1. Hero: what we do, and a way to start straight away */}
      <section className="bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Fix any PDF or image in seconds
            </h1>
            <p className="mt-4 max-w-lg text-lg text-muted">
              Convert, merge, split, compress and protect your files right in the browser.
              Nothing to install, nothing to pay.
            </p>

            <button
              onClick={openSearch}
              className="mt-7 flex w-full max-w-md items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3.5 text-left text-muted shadow-sm transition-colors hover:border-brand"
            >
              <Search size={20} aria-hidden="true" />
              <span className="flex-1">What do you want to do?</span>
              <kbd className="hidden rounded border border-line bg-page px-1.5 py-0.5 text-xs sm:inline">Ctrl K</kbd>
            </button>

            <Link to="/tools" className="btn-primary mt-4 gap-2 px-5 py-3 text-base">
              Browse all {TOOLS.length} tools <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>

          <ConvertDemo />
        </div>

        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-4 border-t border-line px-4 py-5 md:grid-cols-4">
          {FACTS.map((fact) => <Fact key={fact.text} {...fact} />)}
        </ul>
      </section>

      {/* 2. Start with a file: we suggest the tools that fit it */}
      <section className="border-y border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 lg:grid-cols-[2fr_3fr]">
          <Reveal>
            <h2 className="text-2xl font-bold tracking-tight">Not sure which tool you need?</h2>
            <p className="mt-2 max-w-md text-muted">
              Drop your file here. We look at what it is and show the tools that can work with it.
            </p>
          </Reveal>
          <Reveal delay={100}><FileFinder /></Reveal>
        </div>
      </section>

      {/* 3. Popular tools */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <Reveal className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Popular tools</h2>
          <Link to="/tools" className="flex items-center gap-1 text-sm font-medium text-brand hover:underline">
            See all tools <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </Reveal>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((tool, i) => (
            <Reveal key={tool.id} delay={(i % 3) * 80}><ToolCard tool={tool} /></Reveal>
          ))}
        </div>
      </section>

      {/* 4. Browse by what you want to do */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <Reveal>
            <h2 className="text-2xl font-bold tracking-tight">Or start from what you need</h2>
          </Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((category, i) => {
              const tools = TOOLS.filter((t) => t.category === category.id);
              return (
                <Reveal key={category.id} delay={(i % 3) * 80}>
                  <div className="h-full rounded-xl border border-line bg-page p-5">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${category.tint}`}>
                        <ToolIcon name={tools[0].icon} />
                      </span>
                      <h3 className="font-semibold">{category.label}</h3>
                      <span className="ml-auto text-sm text-muted">{tools.length} tools</span>
                    </div>
                    <ul className="mt-4 space-y-1">
                      {tools.map((tool) => (
                        <li key={tool.id}>
                          <Link to={`/tool/${tool.id}`} className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-surface hover:text-brand">
                            {tool.name}
                            <ArrowRight size={14} className="text-muted" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <Reveal><h2 className="text-2xl font-bold tracking-tight">How it works</h2></Reveal>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 120} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* 6. Questions people ask */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 lg:grid-cols-[2fr_3fr]">
          <Reveal><h2 className="text-2xl font-bold tracking-tight">Questions</h2></Reveal>
          <Reveal delay={100} className="divide-y divide-line rounded-xl border border-line">
            {FAQ.map((item) => (
              <details key={item.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {item.q}
                  <ChevronDown size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-2 text-sm text-muted">{item.a}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 7. Closing call to action */}
      <section className="bg-brand">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-10 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">Got a file? Start now.</h2>
            <p className="mt-1 text-white/80">Pick a tool and drop your file in.</p>
          </div>
          <Link to="/tools" className="btn bg-white text-brand hover:bg-brand-soft">Browse all tools</Link>
        </div>
      </section>
    </>
  );
}

function Fact({ icon, text }) {
  const Icon = icon;
  return (
    <li className="flex items-center gap-2.5 text-sm font-medium">
      <Icon size={18} className="shrink-0 text-brand" aria-hidden="true" />
      {text}
    </li>
  );
}

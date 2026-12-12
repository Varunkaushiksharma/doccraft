import { Link, NavLink } from "react-router-dom";
import { FileCog, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { openSearch } from "../lib/search";
import ToolsMenu from "./ToolsMenu";

export default function Header() {
  const { user, logout } = useAuth();

  return (
    // sticky also makes the header the anchor that the tools panel stretches across
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4">
        <Link to="/" className="mr-3 flex items-center gap-2 text-lg font-bold">
          <FileCog size={22} className="text-brand" aria-hidden="true" />
          DocCraft
        </Link>

        <ToolsMenu />

        <button
          onClick={openSearch}
          className="ml-auto flex items-center gap-2 rounded-lg border border-line bg-page px-3 py-2 text-sm text-muted hover:border-brand sm:w-60"
          aria-label="Search tools"
        >
          <Search size={16} aria-hidden="true" />
          <span className="hidden flex-1 text-left sm:inline">Search tools</span>
          <kbd className="hidden rounded border border-line bg-surface px-1.5 text-xs sm:inline">Ctrl K</kbd>
        </button>

        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <NavLink to="/history" className="hidden rounded-lg px-3 py-2 text-sm font-medium hover:bg-page sm:block">History</NavLink>
              <button onClick={logout} className="btn-secondary py-1.5">Log out</button>
            </>
          ) : (
            <Link to="/login" className="btn-secondary py-1.5">Log in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}

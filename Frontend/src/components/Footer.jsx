import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-sm text-muted">
        <p>Your files are deleted from our server after 1 hour and are never shared.</p>
        <Link to="/tools" className="hover:text-ink">All tools</Link>
      </div>
    </footer>
  );
}

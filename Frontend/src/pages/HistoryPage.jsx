import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { historyAPI } from "../lib/api";

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const [records, setRecords] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    historyAPI.list(page)
      .then((res) => { setRecords(res.data.records); setTotalPages(res.data.totalPages); })
      .finally(() => setLoading(false));
  }, [user, page]);

  const remove = async (id) => {
    await historyAPI.remove(id);
    setRecords((rows) => rows.filter((r) => r.id !== id));
  };

  if (authLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Your conversions</h1>

      {loading ? (
        <p className="mt-6 text-muted">Loading…</p>
      ) : records.length === 0 ? (
        <div className="card mt-6 p-8 text-center">
          <p className="font-semibold">Nothing here yet</p>
          <p className="mt-1 text-sm text-muted">Files you convert while logged in will show up here.</p>
          <Link to="/" className="btn-primary mt-4">Pick a tool</Link>
        </div>
      ) : (
        <ul className="card mt-6 divide-y divide-line">
          {records.map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{r.originalFilename}</p>
                <p className="text-sm text-muted">
                  {r.fromFormat} to {r.toFormat} · {r.fileSizeKb} KB · {formatDate(r.createdAt)}
                </p>
              </div>
              <span className={`text-sm font-medium ${r.status === "SUCCESS" ? "text-ok" : "text-danger"}`}>
                {r.status === "SUCCESS" ? "Done" : "Failed"}
              </span>
              <button onClick={() => remove(r.id)} aria-label={`Delete ${r.originalFilename} from history`}
                className="rounded p-1.5 text-muted hover:bg-page hover:text-danger">
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <button className="btn-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="text-sm text-muted">Page {page + 1} of {totalPages}</span>
          <button className="btn-secondary" disabled={page + 1 >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

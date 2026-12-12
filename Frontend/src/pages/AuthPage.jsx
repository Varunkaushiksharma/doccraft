import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../lib/api";

/** One form for both pages: mode is "login" or "register". */
export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(await errorMessage(err, isLogin ? "Wrong email or password." : "Could not create the account."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-bold tracking-tight">{isLogin ? "Log in" : "Create your account"}</h1>
      <p className="mt-1 text-sm text-muted">An account lets you see your conversion history. Tools work without one.</p>

      <form onSubmit={submit} className="card mt-6 space-y-4 p-5">
        {!isLogin && (
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Name</span>
            <input className="input" required value={form.name} onChange={set("name")} autoComplete="name" />
          </label>
        )}
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Email</span>
          <input className="input" type="email" required value={form.email} onChange={set("email")} autoComplete="email" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Password</span>
          <input
            className="input" type="password" required minLength={6} value={form.password} onChange={set("password")}
            autoComplete={isLogin ? "current-password" : "new-password"}
          />
        </label>

        {error && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">{error}</p>}

        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Please wait…" : isLogin ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-muted">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link to={isLogin ? "/register" : "/login"} className="font-medium text-brand hover:underline">
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </div>
  );
}

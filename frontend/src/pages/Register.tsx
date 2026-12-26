import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError, authApi } from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    institution: "",
    research_field: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const result = await authApi.register(form);
      setMessage(result.message);
      navigate("/login", { state: { message: result.message } });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-12">
      <div className="rounded-2xl border border-line bg-card p-8 shadow-sm">
        <h1 className="text-3xl font-bold">Create your OmicsDB account</h1>
        <p className="mt-2 text-sm text-mute">
          Register as a researcher to access your workspace.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium">
              Full name
            </label>
            <input
              id="name"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2.5"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="mb-1 block text-sm font-medium">
              Professional email
            </label>
            <input
              id="register-email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2.5"
            />
          </div>

          <div>
            <label htmlFor="register-password" className="mb-1 block text-sm font-medium">
              Password
            </label>
            <input
              id="register-password"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2.5"
            />
            <p className="mt-1 text-xs text-mute">Minimum 8 characters.</p>
          </div>

          <div>
            <label htmlFor="institution" className="mb-1 block text-sm font-medium">
              Institution / University
            </label>
            <input
              id="institution"
              required
              minLength={2}
              maxLength={200}
              autoComplete="organization"
              value={form.institution}
              onChange={(e) => update("institution", e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2.5"
            />
          </div>

          <div>
            <label htmlFor="research-field" className="mb-1 block text-sm font-medium">
              Research field
            </label>
            <input
              id="research-field"
              required
              minLength={2}
              maxLength={150}
              placeholder="e.g. Bioinformatics, Biotechnology"
              value={form.research_field}
              onChange={(e) => update("research_field", e.target.value)}
              className="w-full rounded-lg border border-line bg-surface px-3 py-2.5"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-mute">
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-emerald-600">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
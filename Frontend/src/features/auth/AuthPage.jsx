import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "./useAuth";

const input = "w-full rounded border border-slate-300 px-3 py-2";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { authenticate } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await authenticate(mode, Object.fromEntries(new FormData(e.target)));
    } catch (err) {
      const data = err.response?.data;
      setError(data?.errors?.[0]?.msg ?? data?.message ?? "Something went wrong. Try again.");
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto mt-24 max-w-sm px-4">
      <h1 className="mb-6 text-2xl font-semibold">
        {isRegister ? "Create your TaskFlow account" : "Log in to TaskFlow"}
      </h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && <input name="username" placeholder="Username" required className={input} />}
        <input name="email" type="email" placeholder="Email" required className={input} />
        <input name="password" type="password" placeholder="Password" required
          minLength={isRegister ? 8 : undefined} className={input} />
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button disabled={busy} className="w-full rounded bg-indigo-600 py-2 text-white disabled:opacity-50">
          {isRegister ? "Create account" : "Log in"}
        </button>
      </form>
      <Link to={isRegister ? "/login" : "/register"} className="mt-4 block text-indigo-600">
        {isRegister ? "I already have an account" : "Create an account"}
      </Link>
    </main>
  );
}
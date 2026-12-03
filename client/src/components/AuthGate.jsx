import { useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import {
  clearOfflineData,
  apiUrl,
  getSavedUser,
  getToken,
  postAuth,
  saveUser,
  setToken,
} from "../services/authClient";

const inputCls =
  "w-full rounded-md border border-slate-600 bg-slate-900 px-3 py-2.5 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-white";

export default function AuthGate({ children }) {
  const [status, setStatus] = useState(() => getToken() ? "loading" : "out"); // loading | out | in
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(typeof navigator === "undefined" ? true : navigator.onLine);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    fetch(apiUrl("/auth/me"), { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        if (r.status === 401) return Promise.reject("expired");
        return r.ok ? r.json() : Promise.reject("error");
      })
      .then((data) => {
        saveUser(data.user);
        setUser(data.user);
        setStatus("in");
      })
      .catch((reason) => {
        if (reason === "expired") {
          setToken(null);
          clearOfflineData().catch((error) => {
            console.error("Unable to clear data after the session expired.", error);
          });
          return setStatus("out");
        }
        // Offline or server unreachable: let a previously signed-in user in with saved data
        const saved = getSavedUser();
        if (saved) {
          setUser(saved);
          setStatus("in");
        } else {
          setStatus("out");
        }
      });
  }, []);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    const expired = () => signOut();
    window.addEventListener("auth:expired", expired);
    return () => window.removeEventListener("auth:expired", expired);
  }, []);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const switchMode = (m) => {
    setMode(m);
    setError("");
  };

  function validate() {
    const email = form.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
    if (mode === "signup") {
      if (!form.name.trim()) return "Enter your full name.";
      const pw = form.password;
      if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw))
        return "Password needs at least 8 characters, with a letter and a number.";
      if (pw !== form.confirm) return "Passwords don’t match.";
    } else if (!form.password) {
      return "Enter your password.";
    }
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);

    setBusy(true);
    setError("");
    try {
      const email = form.email.trim().toLowerCase();
      const data =
        mode === "signup"
          ? await postAuth("/auth/signup", { name: form.name.trim(), email, password: form.password })
          : await postAuth("/auth/login", { email, password: form.password });
      if (!data.token || !data.user) {
        throw new Error("The server returned an invalid sign-in response.");
      }
      await clearOfflineData();
      if (!setToken(data.token)) {
        throw new Error("Your browser could not save the sign-in token.");
      }
      saveUser(data.user);
      setUser(data.user);
      setStatus("in");
      setForm({ name: "", email: "", password: "", confirm: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    setToken(null);
    clearOfflineData().catch((error) => {
      console.error("Unable to clear saved account data during sign-out.", error);
    });
    setUser(null);
    setStatus("out");
    setMode("login");
  }

  if (status === "loading") return null;

  if (status === "in") {
    return <AuthContext.Provider value={{ user, signOut, online }}>{children}</AuthContext.Provider>;
  }

  const signup = mode === "signup";

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="flex flex-col justify-between gap-10 border-b border-slate-700 p-8 md:border-b-0 md:border-r md:p-12">
        <span className="self-start rounded bg-white px-3 py-1 text-sm font-extrabold text-slate-900">
          Stockroom
        </span>
        <div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
            Know what’s on every shelf.
          </h1>
          <p className="mt-4 max-w-sm text-slate-300">
            Sign in to see your items, counts and locations. An account is required to use the app.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center p-6">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="w-full max-w-md rounded-lg border border-slate-700 border-l-4 border-l-white bg-slate-800 p-7"
        >
          <div className="mb-6 flex border-b border-slate-700" role="tablist">
            {[
              ["login", "Sign in"],
              ["signup", "Create account"],
            ].map(([m, label]) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={`-mb-px flex-1 border-b-2 py-2.5 font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  mode === m ? "border-white text-white" : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <h2 className="text-2xl font-bold">{signup ? "Create your account" : "Welcome back"}</h2>
          <p className="mb-2 mt-1 text-sm text-slate-400">
            {signup ? "Set up an account to start tracking stock." : "Sign in to open your inventory."}
          </p>

          {signup && (
            <>
              <label htmlFor="name" className="mb-1 mt-4 block text-sm font-semibold">
                Full name
              </label>
              <input id="name" autoComplete="name" value={form.name} onChange={set("name")} className={inputCls} />
            </>
          )}

          <label htmlFor="email" className="mb-1 mt-4 block text-sm font-semibold">
            Email
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={form.email}
            onChange={set("email")}
            className={inputCls}
          />

          <label htmlFor="password" className="mb-1 mt-4 block text-sm font-semibold">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPw ? "text" : "password"}
              autoComplete={signup ? "new-password" : "current-password"}
              value={form.password}
              onChange={set("password")}
              className={`${inputCls} pr-16`}
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-semibold text-slate-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-white"
            >
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          {signup && (
            <>
              <p className="mt-1 text-xs text-slate-400">At least 8 characters, with a letter and a number.</p>
              <label htmlFor="confirm" className="mb-1 mt-4 block text-sm font-semibold">
                Confirm password
              </label>
              <input
                id="confirm"
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                value={form.confirm}
                onChange={set("confirm")}
                className={inputCls}
              />
            </>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-6 w-full rounded-md bg-white py-3 font-extrabold text-slate-900 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:cursor-wait disabled:opacity-60"
          >
            {signup ? "Create account" : "Sign in"}
          </button>

          <p role="alert" aria-live="polite" className="mt-3 min-h-6 text-sm font-semibold text-red-400">
            {error}
          </p>
        </form>
      </section>
    </main>
  );
}

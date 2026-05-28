import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { KeyRound, LogIn, RotateCcw } from "lucide-react";
import { recoverPassword, registerUser } from "../api/users";
import FormField from "../components/FormField";
import Message from "../components/Message";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "admin", password: "admin123", recoveryAnswer: "smartpark", newPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (user) return <Navigate to="/reports" replace />;

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      if (mode === "login") {
        await login({ username: form.username, password: form.password });
        navigate("/reports");
      } else if (mode === "register") {
        await registerUser({ username: form.username, password: form.password, recoveryAnswer: form.recoveryAnswer });
        setMessage("Account created. You can login now.");
        setMode("login");
      } else {
        await recoverPassword({ username: form.username, recoveryAnswer: form.recoveryAnswer, newPassword: form.newPassword });
        setMessage("Password recovered. Login with the new password.");
        setMode("login");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Request failed.");
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_440px]">
      <section className="flex items-center bg-ink px-6 py-12 text-white">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 inline-flex rounded-md bg-sun px-4 py-2 text-sm font-bold text-ink shadow-sm">SmartPark Rubavu</div>
          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Employee Payroll Management System</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">
            Record departments, employees, salaries, deductions, and generate monthly payroll reports from one responsive dashboard.
          </p>
          <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
            {["Departments", "Employees", "Payroll"].map((item) => (
              <div key={item} className="rounded-md border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white shadow-sm">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="flex items-center px-5 py-10">
        <form onSubmit={handleSubmit} className="surface w-full p-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-park text-white shadow-sm">
              <KeyRound size={22} />
            </span>
            <div>
              <h2 className="text-xl font-bold text-ink">{mode === "login" ? "Login" : mode === "register" ? "Create account" : "Recover password"}</h2>
              <p className="text-sm text-slate-500">Default account: admin / admin123</p>
            </div>
          </div>
          <div className="space-y-4">
            <FormField label="Username">
              <input className="field" value={form.username} onChange={(e) => update("username", e.target.value)} required />
            </FormField>
            {mode !== "recover" && (
              <FormField label="Password">
                <input className="field" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required minLength={6} />
              </FormField>
            )}
            {mode !== "login" && (
              <FormField label="Recovery answer">
                <input className="field" value={form.recoveryAnswer} onChange={(e) => update("recoveryAnswer", e.target.value)} required />
              </FormField>
            )}
            {mode === "recover" && (
              <FormField label="New password">
                <input className="field" type="password" value={form.newPassword} onChange={(e) => update("newPassword", e.target.value)} required minLength={6} />
              </FormField>
            )}
            <Message message={message} />
            <Message message={error} type="error" />
            <button className="flex w-full items-center justify-center gap-2 rounded-md bg-park px-4 py-3 font-bold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-park focus:ring-offset-2">
              {mode === "recover" ? <RotateCcw size={18} /> : <LogIn size={18} />}
              {mode === "login" ? "Login" : mode === "register" ? "Create account" : "Recover password"}
            </button>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <button type="button" onClick={() => setMode("login")} className="font-semibold text-park hover:text-teal-800">Login</button>
            <button type="button" onClick={() => setMode("register")} className="font-semibold text-park hover:text-teal-800">Register</button>
            <button type="button" ojs
            onClick={() => setMode("recover")} className="font-semibold text-park hover:text-teal-800">Recover password</button>
          </div>
        </form>
      </section>
    </div>
  );
}

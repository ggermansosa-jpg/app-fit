"use client";

import { useState } from "react";
import { sb } from "@/lib/supabase";

export function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const { data, error } = mode === "in" ? await sb().auth.signInWithPassword({ email, password }) : await sb().auth.signUp({ email, password });
    setBusy(false);
    if (error) return setMsg(traducir(error.message));
    if (mode === "up" && !data.session) setMsg("Te mandamos un mail para confirmar la cuenta. Confirmalo y después ingresá.");
  }

  return (
    <div className="auth">
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div className="logo">💪</div>
        <h1 style={{ margin: 0 }}>App Fit</h1>
        <p className="sub">Dieta, entrenamiento y progreso para dos</p>
      </div>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="text" inputMode="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="pw">Contraseña</label>
          <input id="pw" type="password" minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} required value={password} onChange={(e) => setPassword(e.target.value)}
            style={{ width: "100%", padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 11, background: "var(--bg)" }} />
        </div>
        {msg && <p className="err">{msg}</p>}
        <button className="btn block" disabled={busy}>{busy ? "…" : mode === "in" ? "Ingresar" : "Crear cuenta"}</button>
      </form>
      <div style={{ textAlign: "center", marginTop: 12 }}>
        <button className="linkbtn" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }}>
          {mode === "in" ? "¿Primera vez? Crear cuenta" : "Ya tengo cuenta, ingresar"}
        </button>
      </div>
    </div>
  );
}

function traducir(m: string) {
  if (/invalid login/i.test(m)) return "Email o contraseña incorrectos.";
  if (/already registered/i.test(m)) return "Ese email ya tiene cuenta. Ingresá.";
  if (/email not confirmed/i.test(m)) return "Falta confirmar el email (revisá tu correo).";
  if (/password/i.test(m)) return "La contraseña debe tener al menos 6 caracteres.";
  return m;
}

export function Welcome({ reload }: { reload: () => Promise<void> }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [join, setJoin] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const { error } = await sb().rpc("setup_member", { p_name: name, p_code: join ? code : null });
    setBusy(false);
    if (error) return setMsg(error.message);
    await reload();
  }

  return (
    <div className="auth">
      <h1 style={{ marginTop: 0 }}>¡Bienvenido/a! 👋</h1>
      <p className="sub">La app se comparte en pareja: el primero crea el hogar y el otro se suma con un código.</p>
      <div className="seg" style={{ margin: "16px 0" }}>
        <button type="button" className={!join ? "on" : ""} onClick={() => setJoin(false)}>Crear nuestro hogar</button>
        <button type="button" className={join ? "on" : ""} onClick={() => setJoin(true)}>Tengo un código</button>
      </div>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="nm">Tu nombre</label>
          <input id="nm" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Germán" />
        </div>
        {join && (
          <div className="field">
            <label htmlFor="cd">Código de tu pareja</label>
            <input id="cd" type="text" required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Ej: 4F9A2C" />
            <p className="muted">Lo ve en la pestaña Perfil.</p>
          </div>
        )}
        {msg && <p className="err">{msg}</p>}
        <button className="btn block" disabled={busy}>{busy ? "…" : "Continuar"}</button>
      </form>
      <div style={{ textAlign: "center", marginTop: 12 }}>
        <button className="linkbtn" onClick={() => sb().auth.signOut()}>Salir</button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Login, Welcome } from "./Auth";
import { Store, useStore } from "./Store";
import { Hoy } from "./Hoy";
import { Entreno } from "./Entreno";
import { Progreso } from "./Progreso";
import { Perfil, ProfileForm } from "./Perfil";
import { Sheet } from "./ui";

export type Tab = "hoy" | "entreno" | "progreso" | "perfil";

export function App() {
  return (
    <Store auth={<Login />} welcome={(reload) => <Welcome reload={reload} />}>
      <Shell />
    </Store>
  );
}

const TABS: [Tab, string, string][] = [
  ["hoy", "Hoy", "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"],
  ["entreno", "Entreno", "M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"],
  ["progreso", "Progreso", "M4 19l5-6 4 3 7-9M15 7h5v5"],
  ["perfil", "Perfil", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"],
];

function Shell() {
  const { profiles, pid, setPid } = useStore();
  const [tab, setTabState] = useState<Tab>("hoy");
  const [session, setSession] = useState<string | null>(null);
  const [newProfile, setNewProfile] = useState(false);
  const p = profiles.find((x) => x.id === pid) || null;

  useEffect(() => {
    const t = new URLSearchParams(location.search).get("tab");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (t && TABS.some((x) => x[0] === t)) setTabState(t as Tab);
  }, []);

  const setTab = (t: Tab) => { setTabState(t); window.scrollTo(0, 0); };
  const goTrain = (key: string) => { setSession(key); setTab("entreno"); };

  return (
    <>
      <div className="wrap">
        <header className="top">
          <h1>App Fit</h1>
          <div className="pills">
            {profiles.map((x) => (
              <button key={x.id} className={`pill ${p && x.id === p.id ? "on" : ""}`} onClick={() => { setPid(x.id); setSession(null); }}>{x.name}</button>
            ))}
            {p && profiles.length < 4 && <button className="pill" aria-label="Agregar perfil" onClick={() => setNewProfile(true)}>+</button>}
          </div>
        </header>
        <main>
          {!p ? (
            <div className="card empty">
              <h2>Creá tu perfil 💪</h2>
              <p className="sub">Con tus datos calculo calorías, macros, plan de comidas y rutina. Después tu pareja crea el suyo (con su cuenta o desde el botón +).</p>
              <button className="btn" onClick={() => setNewProfile(true)}>Crear mi perfil</button>
            </div>
          ) : tab === "hoy" ? (
            <Hoy p={p} goTrain={goTrain} />
          ) : tab === "entreno" ? (
            <Entreno p={p} session={session} setSession={setSession} goPerfil={() => setTab("perfil")} />
          ) : tab === "progreso" ? (
            <Progreso p={p} />
          ) : (
            <Perfil p={p} />
          )}
        </main>
      </div>
      <nav className="tabs">
        <div className="in">
          {TABS.map(([k, l, d]) => (
            <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
              {l}
            </button>
          ))}
        </div>
      </nav>
      {newProfile && (
        <Sheet onClose={() => setNewProfile(false)}>
          <h2>Nuevo perfil</h2>
          <p className="sub">Con esto calculo calorías, macros y rutina. Lo podés cambiar cuando quieras.</p>
          <ProfileForm onDone={() => { setNewProfile(false); setTab("hoy"); }} />
        </Sheet>
      )}
    </>
  );
}

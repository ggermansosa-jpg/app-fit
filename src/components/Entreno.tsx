"use client";

import { useState } from "react";
import { MUSCLES, SESS } from "@/lib/data";
import { buildSession, exOptions, sessionList, todaySession, type Profile, type Workout } from "@/lib/fit";
import { num, today } from "@/lib/format";
import { useStore } from "./Store";
import { Check, Seg } from "./ui";

export function Entreno({ p, session, setSession, goPerfil }: { p: Profile; session: string | null; setSession: (k: string) => void; goPerfil: () => void }) {
  const { getDay, saveDay, saveProfile, toast } = useStore();
  const date = today();
  const ts = todaySession(p, date);
  const list = sessionList(p);
  const key = session && SESS[session] && list.includes(session) ? session : ts.key;
  const day = getDay(p.id, date);
  const w: Partial<Workout> = day.workout && day.workout.session === key ? day.workout : {};
  const exs = buildSession(p, key);
  const checks = w.checks || {};
  const doneN = exs.filter((e) => checks[e.pt]).length;

  const editWorkout = (fn: (wk: Workout) => void) =>
    saveDay(p.id, date, (d) => {
      if (!d.workout || d.workout.session !== key) d.workout = { session: key, checks: {}, w: {} };
      fn(d.workout);
    });

  const toggleFocus = (m: string) => {
    const f = new Set(p.focus || []);
    if (f.has(m)) f.delete(m); else f.add(m);
    saveProfile({ ...p, focus: [...f] });
  };
  const swap = (pt: string) => {
    const opts = exOptions(p, pt);
    const i = Math.max(0, opts.findIndex((o) => o[0] === p.swaps?.[pt]));
    saveProfile({ ...p, swaps: { ...(p.swaps || {}), [pt]: opts[(i + 1) % opts.length][0] } });
  };

  return (
    <>
      <div className="card">
        <div style={{ marginBottom: 12 }}>
          <Seg value={p.place === "gym" ? "gym" : "casa"} options={[["casa", "🏠 Casa"], ["gym", "🏋️ Gimnasio"]]} onChange={(v) => saveProfile({ ...p, place: v })} />
        </div>
        <div className="sub" style={{ marginBottom: 6 }}>¿Qué querés crecer más? <span className="muted">(suma series y ejercicios)</span></div>
        <div className="chips">
          {MUSCLES.map(([k, l]) => (
            <button key={k} className={`chip ${(p.focus || []).includes(k) ? "on" : ""}`} onClick={() => toggleFocus(k)}>{l}</button>
          ))}
        </div>
        {p.place !== "gym" && !(p.equipment || []).length && (
          <div className="hint">Estás entrenando sin equipo. Si tenés mancuernas, corebag u otra cosa, marcalo en <button className="linkbtn" style={{ padding: 0 }} onClick={goPerfil}>Perfil</button> y la rutina se adapta.</div>
        )}
      </div>

      <div className="chips" style={{ marginBottom: 10 }}>
        {[...new Set(list)].map((k) => (
          <button key={k} className={`chip ${k === key ? "on" : ""}`} onClick={() => setSession(k)}>{SESS[k].n}{k === ts.key && ts.training ? " · hoy" : ""}</button>
        ))}
      </div>

      <div className="card">
        <div className="row between"><h2 style={{ margin: 0 }}>{SESS[key].n}</h2><span className="sub">{doneN}/{exs.length}</span></div>
        {exs.map((e) => {
          const lastKg = p.lastW?.[e.name];
          return (
            <div className="ex" key={e.pt}>
              <Check on={!!checks[e.pt]} onClick={() => editWorkout((wk) => { wk.checks = { ...(wk.checks || {}), [e.pt]: !checks[e.pt] }; })} label={`Marcar ${e.name}`} />
              <div className="body">
                <div className="nm">{e.name}{e.focus && <span className="tag">foco</span>}</div>
                <div className="sub"><b>{e.sets} × {e.reps}</b> · descanso {e.rest} s</div>
                <div className="muted">{e.tip}</div>
                <div className="kg">
                  {e.load && (
                    <>
                      <KgInput
                        initial={w.w?.[e.name] ?? null}
                        placeholder={lastKg != null ? String(lastKg) : "kg"}
                        label={`Kilos ${e.name}`}
                        onSave={(v) => {
                          editWorkout((wk) => { wk.w = { ...(wk.w || {}), [e.name]: v }; });
                          if (v != null) saveProfile({ ...p, lastW: { ...(p.lastW || {}), [e.name]: v } });
                        }}
                      />
                      <span className="muted">kg{lastKg != null ? ` · última vez ${lastKg} kg` : ""}</span>
                    </>
                  )}
                  {e.alts > 1 && <button className="btn small ghost" style={{ marginLeft: "auto" }} onClick={() => swap(e.pt)}>↻ Cambiar</button>}
                </div>
              </div>
            </div>
          );
        })}
        <button className="btn block" style={{ marginTop: 6 }} onClick={() => { editWorkout((wk) => { wk.done = !wk.done; }); if (!w.done) toast("¡Bien ahí! Entrenamiento guardado 💪"); }}>
          {w.done ? "✓ Entrenamiento completado" : "Terminar entrenamiento"}
        </button>
      </div>
      <p className="muted">Progresión: cuando completes todas las series en el tope de repeticiones, subí el peso (o las repeticiones si es sin peso). Dejá 1-2 repeticiones en reserva.</p>
    </>
  );
}

function KgInput({ initial, placeholder, label, onSave }: { initial: number | null; placeholder: string; label: string; onSave: (v: number | null) => void }) {
  const [v, setV] = useState(initial != null ? String(initial) : "");
  return (
    <input
      inputMode="decimal"
      placeholder={placeholder}
      value={v}
      aria-label={label}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => { const n = num(v); if (n !== initial) onSave(n); }}
    />
  );
}

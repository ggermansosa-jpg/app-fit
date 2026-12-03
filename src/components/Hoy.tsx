"use client";

import { useState } from "react";
import { EVENTS, FOODS, MEALS, SESS } from "@/lib/data";
import { buildSession, dayPlan, todaySession, unitHint, type Profile } from "@/lib/fit";
import { DOW, MON, daysBetween, num, parseYmd, today } from "@/lib/format";
import { useStore } from "./Store";
import { Check, MacroBar, Ring, Sheet } from "./ui";
import { MeasureSheet } from "./Progreso";
import { FoodSearch } from "./FoodSearch";
import { forGrams } from "@/lib/foodSearch";

export function Hoy({ p, goTrain }: { p: Profile; goTrain: (key: string) => void }) {
  const { profiles, measures, getDay, saveDay } = useStore();
  const [evOpen, setEvOpen] = useState(false);
  const [mOpen, setMOpen] = useState(false);
  const [fsOpen, setFsOpen] = useState(false);
  const date = today();
  const d = parseYmd(date);
  const day = getDay(p.id, date);
  const plan = dayPlan(p, profiles.findIndex((x) => x.id === p.id), date, day, measures);
  const T = plan.T;

  const eaten = { k: 0, p: 0, c: 0, f: 0 };
  for (const m of plan.meals) {
    if (!day.eaten?.[m.s]) continue;
    const t = m.event ? { k: plan.ev!.kcal, p: plan.ev!.p, c: plan.ev!.c, f: plan.ev!.f } : m.tot;
    eaten.k += t.k; eaten.p += t.p; eaten.c += t.c; eaten.f += t.f;
  }
  const extras = day.extras || [];
  for (const x of extras) {
    const t = forGrams(x, x.g);
    eaten.k += t.k; eaten.p += t.p; eaten.c += t.c; eaten.f += t.f;
  }
  const mine = measures.filter((m) => m.profile_id === p.id);
  const last = mine[mine.length - 1];
  const due = !last || daysBetween(last.date, date) >= 7;
  const ts = todaySession(p, date);
  const wdone = !!(day.workout?.done && day.workout.session === ts.key);

  return (
    <>
      <div className="sub" style={{ margin: "-4px 0 10px" }}>{DOW[d.getDay()]} {d.getDate()} de {MON[d.getMonth()]} · {T.goal.n}</div>
      {due && (
        <div className="banner">
          <span>📏 {last ? "Pasó una semana: toca medir." : "Cargá tus primeras medidas."}</span>
          <button className="btn small" onClick={() => setMOpen(true)}>Cargar</button>
        </div>
      )}
      <div className="card">
        <div className="row between">
          <div>
            <div className="muted" style={{ textTransform: "uppercase", letterSpacing: ".06em", fontWeight: 700 }}>Entreno de hoy</div>
            <h3 style={{ marginTop: 2 }}>{ts.training ? SESS[ts.key].n : "Día de descanso"}</h3>
            <div className="sub">
              {ts.training ? (wdone ? "¡Hecho! 💪" : `${buildSession(p, ts.key).length} ejercicios · ${p.place === "gym" ? "Gimnasio" : "Casa"}`) : "Caminá 8-10 mil pasos. Si querés, entrená igual."}
            </div>
          </div>
          <button className={`btn ${ts.training && !wdone ? "" : "ghost"}`} onClick={() => goTrain(ts.key)}>
            {ts.training ? (wdone ? "Ver" : "Empezar") : "Entrenar"}
          </button>
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ gap: 14 }}>
          <Ring val={eaten.k} tgt={T.kcal} />
          <div style={{ flex: 1 }}>
            <div className="sub">Objetivo del día</div>
            <div className="big">{T.kcal} <span style={{ fontSize: 15, fontWeight: 600, color: "var(--ink2)" }}>kcal</span></div>
            <div className="muted">{eaten.k > T.kcal + 50 ? `Te pasaste ${Math.round(eaten.k - T.kcal)} kcal.` : `Te quedan ${Math.max(0, Math.round(T.kcal - eaten.k))} kcal.`}</div>
          </div>
        </div>
        <div className="bars">
          <MacroBar lbl="Proteína" val={eaten.p} tgt={T.p} color="var(--p)" />
          <MacroBar lbl="Carbos" val={eaten.c} tgt={T.c} color="var(--c)" />
          <MacroBar lbl="Grasas" val={eaten.f} tgt={T.f} color="var(--f)" />
        </div>
        <button className="btn soft block" style={{ marginTop: 12 }} onClick={() => setFsOpen(true)}>🔍 Buscar y sumar un alimento</button>
        {extras.length > 0 && (
          <ul className="items" style={{ marginTop: 10 }}>
            {extras.map((x) => (
              <li key={x.id}>
                <span>{x.name} <span className="muted">· {x.g} g · {x.slot === "extra" ? "extra" : x.slot}</span></span>
                <b>
                  {Math.round(forGrams(x, x.g).k)} kcal{" "}
                  <button className="linkbtn" style={{ padding: "0 4px", color: "var(--muted)" }} aria-label={`Quitar ${x.name}`}
                    onClick={() => saveDay(p.id, date, (d) => { d.extras = (d.extras || []).filter((e) => e.id !== x.id); })}>✕</button>
                </b>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <div className="row between" style={{ marginBottom: 10 }}>
          <h2 style={{ margin: 0 }}>Comidas</h2>
          <button className={`btn small ${plan.ev ? "soft" : "ghost"}`} onClick={() => setEvOpen(true)}>{plan.ev ? "🎉 Editar evento" : "🍕 ¿Evento a la noche?"}</button>
        </div>
        {plan.ev && (
          <div className="hint" style={{ margin: "0 0 12px" }}>
            Ajusté desayuno, almuerzo y merienda: proteína alta y menos grasa y carbos, para dejar lugar al evento.{" "}
            {plan.over > 80 ? (
              <><b>Igual te pasás ~{plan.over} kcal</b>: mañana y pasado restá ~{Math.round(plan.over / 2 / 10) * 10} kcal (salteá la grasa agregada o achicá el carbo).</>
            ) : "Te mantenés dentro del objetivo. 👌"}
          </div>
        )}
        {plan.meals.map((m) => {
          const done = !!day.eaten?.[m.s];
          const toggle = () => saveDay(p.id, date, (x) => { x.eaten = { ...(x.eaten || {}), [m.s]: !done }; });
          if (m.event) {
            return (
              <div key={m.s} className={`meal ${done ? "done" : ""}`}>
                <div className="hd">
                  <div className="t"><div className="slot">Cena · evento</div><div className="name">{plan.ev!.labels.join(" + ")}</div></div>
                  <Check on={done} onClick={toggle} label="Marcar cena" />
                </div>
                <div className="evt">
                  <b>~{Math.round(plan.ev!.kcal)} kcal</b> · P {Math.round(plan.ev!.p)} · C {Math.round(plan.ev!.c)} · G {Math.round(plan.ev!.f)}
                  <div className="muted" style={{ marginTop: 4 }}>Tips: tomá agua, sumá una ensalada antes y disfrutá sin culpa. Mañana volvés al plan.</div>
                </div>
              </div>
            );
          }
          return (
            <div key={m.s} className={`meal ${done ? "done" : ""}`}>
              <div className="hd">
                <div className="t"><div className="slot">{m.label} · {Math.round(m.tot.k)} kcal</div><div className="name">{m.n}</div></div>
                <Check on={done} onClick={toggle} label={`Marcar ${m.label}`} />
              </div>
              <ul className="items">
                {m.items.map((it) => (
                  <li key={it.k}><span>{FOODS[it.k].n}</span><b>{it.g} g<span className="muted">{unitHint(it.k, it.g)}</span></b></li>
                ))}
              </ul>
              <div className="row between">
                <span className="muted">P {Math.round(m.tot.p)} · C {Math.round(m.tot.c)} · G {Math.round(m.tot.f)}</span>
                <button className="btn small ghost" onClick={() => saveDay(p.id, date, (x) => { x.choice = { ...(x.choice || {}), [m.s]: (m.idx + 1) % MEALS[m.s].length }; })}>↻ Otra opción</button>
              </div>
            </div>
          );
        })}
        <p className="muted" style={{ margin: "12px 0 0" }}>Pesos en crudo. Verduras y ensalada libres, condimentá con sal, especias y limón.</p>
      </div>
      {evOpen && <EventSheet p={p} onClose={() => setEvOpen(false)} />}
      {mOpen && <MeasureSheet p={p} onClose={() => setMOpen(false)} />}
      {fsOpen && <FoodSearch p={p} onClose={() => setFsOpen(false)} />}
    </>
  );
}

function EventSheet({ p, onClose }: { p: Profile; onClose: () => void }) {
  const { getDay, saveDay, toast } = useStore();
  const date = today();
  const ev = getDay(p.id, date).event;
  const [items, setItems] = useState<string[]>(ev?.items || []);
  const [customName, setCustomName] = useState(ev?.customName || "");
  const [custom, setCustom] = useState(ev?.custom ? String(ev.custom) : "");

  const save = () => {
    const ck = num(custom);
    if (!items.length && !ck) return toast("Elegí qué vas a comer o poné las kcal.");
    saveDay(p.id, date, (d) => { d.event = { items, custom: ck, customName: customName.trim() }; });
    toast("Listo: ajusté tus comidas de hoy.");
    onClose();
  };
  const clear = () => {
    saveDay(p.id, date, (d) => { d.event = null; if (d.eaten) delete d.eaten.cena; });
    onClose();
  };

  return (
    <Sheet onClose={onClose}>
      <h2>¿Qué vas a comer a la noche?</h2>
      <p className="sub">Elegí uno o más. Reorganizo el resto del día para que sigas cerca de tu objetivo.</p>
      <div className="chips" style={{ margin: "12px 0" }}>
        {EVENTS.map((e) => (
          <button key={e.k} className={`chip ${items.includes(e.k) ? "on" : ""}`} onClick={() => setItems((l) => (l.includes(e.k) ? l.filter((x) => x !== e.k) : [...l, e.k]))}>
            {e.e} {e.n} <span className="muted">~{e.kcal}</span>
          </button>
        ))}
      </div>
      <div className="grid2">
        <div className="field"><label htmlFor="evname">Otro (opcional)</label><input id="evname" type="text" placeholder="Ej: Milanesa con papas" value={customName} onChange={(e) => setCustomName(e.target.value)} /></div>
        <div className="field"><label htmlFor="evkcal">kcal aprox.</label><input id="evkcal" type="number" inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value)} /></div>
      </div>
      <div className="grid2">
        <button className="btn ghost" onClick={clear}>Quitar evento</button>
        <button className="btn" onClick={save}>Ajustar mi día</button>
      </div>
    </Sheet>
  );
}

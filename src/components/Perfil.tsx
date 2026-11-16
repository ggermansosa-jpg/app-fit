"use client";

import { useState } from "react";
import { EQUIP, MUSCLES, WEEK } from "@/lib/data";
import { ACT, GOALS, bmrOf, targets, type Goal, type Profile, type ProfileData } from "@/lib/fit";
import { DOWS, fmt1, num } from "@/lib/format";
import { sb } from "@/lib/supabase";
import { useStore } from "./Store";
import { Seg } from "./ui";

export function Perfil({ p }: { p: Profile }) {
  const { measures, household, members, me } = useStore();
  const T = targets(p, measures);
  const others = members.filter((m) => m.user_id !== me.user_id);
  return (
    <>
      <div className="card">
        <h2>Tus números</h2>
        <div className="grid3" style={{ textAlign: "center" }}>
          <div><div className="sub">Basal</div><b>{T.bmr}</b></div>
          <div><div className="sub">Gasto total</div><b>{T.tdee}</b></div>
          <div><div className="sub">Objetivo</div><b>{T.kcal}</b></div>
        </div>
        <div className="hint">
          Fórmula Mifflin-St Jeor con {fmt1(T.w)} kg × factor de actividad,{" "}
          {T.adj < 0 ? `con déficit del ${Math.round(-T.adj * 100)}%` : T.adj > 0 ? `con superávit del ${Math.round(T.adj * 100)}%` : "sin déficit"} ({T.kcal - T.tdee} kcal/día).
          Proteína {T.goal.pk} g/kg ({T.p} g), grasas {T.f} g, carbos {T.c} g. El peso se actualiza solo con tu última medida.
        </div>
      </div>
      <div className="card">
        <h2>Perfil de {p.name}</h2>
        <ProfileForm key={p.id} p={p} />
      </div>
      <div className="card">
        <h2>Tu pareja</h2>
        {others.length ? (
          <p className="sub">Compartís el hogar con <b>{others.map((m) => m.display_name).join(", ")}</b>. Cada uno ve y edita todos los perfiles.</p>
        ) : (
          <>
            <p className="sub">Que tu pareja cree su cuenta en esta misma página, elija <b>Tengo un código</b> y ponga:</p>
            <div className="code">{household.invite_code}</div>
          </>
        )}
        <button className="btn small ghost" style={{ marginTop: 10 }} onClick={() => sb().auth.signOut()}>Cerrar sesión ({me.display_name})</button>
      </div>
    </>
  );
}

export function ProfileForm({ p, onDone }: { p?: Profile; onDone?: () => void }) {
  const { saveProfile, createProfile, toast } = useStore();
  const isNew = !p;
  const [f, setF] = useState<ProfileData & { name: string }>(() =>
    p
      ? { ...p }
      : { name: "", sex: "f", activity: 1.375, goal: "recomp", adj: -10, place: "casa", days: [1, 3, 5], equipment: ["mancuernas", "corebag"], focus: [] },
  );
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));
  const toggle = (k: "days" | "equipment" | "focus", v: string | number) => {
    const l = (f[k] || []) as (string | number)[];
    set({ [k]: l.includes(v) ? l.filter((x) => x !== v) : [...l, v] } as Partial<typeof f>);
  };
  const goal: Goal = f.goal || "recomp";
  const adj = f.adj ?? Math.round(GOALS[goal].adj * 100);
  const w = num(f.weight), h = num(f.height), a = num(f.age);
  const tdee = w && h && a ? bmrOf(f.sex, w, h, a) * Number(f.activity || 1.375) : null;
  const numField = (k: "age" | "height" | "weight", l: string) => (
    <div className="field">
      <label htmlFor={`pf_${k}`}>{l}</label>
      <input id={`pf_${k}`} type="number" inputMode="decimal" value={f[k] ?? ""} onChange={(e) => set({ [k]: num(e.target.value) })} />
    </div>
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return toast("Poné un nombre.");
    if (!f.age || !f.height || !f.weight) return toast("Completá edad, altura y peso.");
    if (!(f.days || []).length) return toast("Elegí al menos un día de entreno.");
    const { name, ...rest } = f;
    const data: ProfileData = { ...rest, adj };
    delete (data as Partial<Profile>).id;
    delete (data as Partial<Profile>).created_at;
    if (isNew) {
      setBusy(true);
      const id = await createProfile(name.trim(), data);
      setBusy(false);
      if (id) { toast("Perfil creado ✓"); onDone?.(); }
    } else {
      saveProfile({ ...data, id: p!.id, name: name.trim(), created_at: p!.created_at });
      toast("Guardado ✓");
      onDone?.();
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="field"><label htmlFor="pf_name">Nombre</label><input id="pf_name" type="text" value={f.name} placeholder="Ej: Sofi" onChange={(e) => set({ name: e.target.value })} /></div>
      <div className="field"><label>Sexo (para la fórmula)</label><Seg value={f.sex === "m" ? "m" : "f"} options={[["f", "Mujer"], ["m", "Hombre"]]} onChange={(v) => set({ sex: v })} /></div>
      <div className="grid3">{numField("age", "Edad")}{numField("height", "Altura (cm)")}{numField("weight", "Peso (kg)")}</div>
      <div className="field">
        <label htmlFor="pf_activity">Actividad diaria</label>
        <select id="pf_activity" value={f.activity ?? 1.375} onChange={(e) => set({ activity: Number(e.target.value) })}>
          {ACT.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div className="field">
        <label>Objetivo</label>
        <div className="chips">
          {(Object.keys(GOALS) as Goal[]).map((k) => (
            <button type="button" key={k} className={`chip ${goal === k ? "on" : ""}`} onClick={() => set({ goal: k, adj: Math.round(GOALS[k].adj * 100) })}>{GOALS[k].n}</button>
          ))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="pf_adj">Déficit / superávit calórico</label>
        <input id="pf_adj" type="range" min={-30} max={20} step={5} value={adj} onChange={(e) => set({ adj: Number(e.target.value) })} style={{ width: "100%", accentColor: "var(--acc)" }} />
        <div className="hint" style={{ marginTop: 4 }}>
          <b>{adj > 0 ? "+" : ""}{adj}%</b>
          {tdee && <> → <b>{Math.round((tdee * (1 + adj / 100)) / 10) * 10} kcal/día</b> (mantenimiento {Math.round(tdee / 10) * 10})</>}
          <br />{GOALS[goal].rec}{adj <= -30 ? " ⚠️ Muy agresivo." : ""}
        </div>
      </div>
      <div className="field">
        <label>¿Qué días entrenás?</label>
        <div className="chips">{WEEK.map((d) => <button type="button" key={d} className={`chip ${(f.days || []).includes(d) ? "on" : ""}`} onClick={() => toggle("days", d)}>{DOWS[d]}</button>)}</div>
      </div>
      <div className="field"><label>¿Dónde?</label><Seg value={f.place === "gym" ? "gym" : "casa"} options={[["casa", "🏠 Casa"], ["gym", "🏋️ Gimnasio"]]} onChange={(v) => set({ place: v })} /></div>
      <div className="field">
        <label>Equipo que tenés en casa <span className="muted">(ej: 2 mancuernas de 10 kg + corebag de 20 kg)</span></label>
        <div className="chips">{EQUIP.map(([k, l]) => <button type="button" key={k} className={`chip ${(f.equipment || []).includes(k) ? "on" : ""}`} onClick={() => toggle("equipment", k)}>{l}</button>)}</div>
      </div>
      <div className="field">
        <label>Músculos a priorizar (opcional)</label>
        <div className="chips">{MUSCLES.map(([k, l]) => <button type="button" key={k} className={`chip ${(f.focus || []).includes(k) ? "on" : ""}`} onClick={() => toggle("focus", k)}>{l}</button>)}</div>
      </div>
      <button className="btn block" type="submit" disabled={busy}>{isNew ? "Crear perfil" : "Guardar cambios"}</button>
    </form>
  );
}

"use client";

import { useState } from "react";
import { MFIELDS, goodDir, type MField, type Measure, type Pose, type Profile } from "@/lib/fit";
import { fmt1, fmtDate, num, today } from "@/lib/format";
import { useStore } from "./Store";
import { Seg, Sheet } from "./ui";

const POSES: [Pose, string][] = [["frente", "Frente"], ["perfil", "Perfil"], ["espalda", "Espalda"]];

function Delta({ delta, dir, unit }: { delta: number | null; dir: number; unit: string }) {
  if (delta == null || Math.abs(delta) < 0.05) return <span className="delta neu">= sin cambio</span>;
  const cls = dir === 0 ? "neu" : Math.sign(delta) === dir ? "good" : "badd";
  return <span className={`delta ${cls}`}>{delta > 0 ? "▲" : "▼"} {fmt1(Math.abs(delta))} {unit}</span>;
}

function Chart({ pts, unit }: { pts: { x: string; y: number }[]; unit: string }) {
  const [tip, setTip] = useState<number | null>(null);
  const W = 160, H = 62, pt = 8, pb = 6;
  const ys = pts.map((p) => p.y), mn = Math.min(...ys), mx = Math.max(...ys), span = mx - mn || 1;
  const X = (i: number) => 2 + (i * (W - 4)) / (pts.length - 1);
  const Y = (v: number) => pt + (H - pt - pb) * (1 - (v - mn) / span);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p.y).toFixed(1)}`).join(" ");
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const cx = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    pts.forEach((_, i) => { if (Math.abs(X(i) - cx) < Math.abs(X(best) - cx)) best = i; });
    setTip(best);
  };
  return (
    <div style={{ position: "relative" }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Evolución en ${unit}`} onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setTip(null)}>
        <line x1="0" x2={W} y1={H - pb} y2={H - pb} stroke="var(--line)" strokeWidth="1" />
        <path d={path} fill="none" stroke="var(--acc)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => (
          <circle key={p.x} cx={X(i)} cy={Y(p.y)} r={i === pts.length - 1 || i === tip ? 3.5 : 2.5} fill={i === pts.length - 1 ? "var(--acc)" : "var(--card)"} stroke="var(--acc)" strokeWidth="1.5" />
        ))}
      </svg>
      {tip != null && (
        <div className="tip" style={{ left: `${(X(tip) / W) * 100}%`, top: `${(Y(pts[tip].y) / H) * 100}%` }}>
          {fmtDate(pts[tip].x)}: {fmt1(pts[tip].y)} {unit}
        </div>
      )}
    </div>
  );
}

export function Progreso({ p }: { p: Profile }) {
  const { measures, photoUrl } = useStore();
  const [open, setOpen] = useState<string | null | false>(false);
  const [pose, setPose] = useState<Pose>("frente");
  const [phA, setPhA] = useState<string | null>(null);
  const [phB, setPhB] = useState<string | null>(null);
  const ms = measures.filter((m) => m.profile_id === p.id);

  const header = <button className="btn block" style={{ marginBottom: 12 }} onClick={() => setOpen(null)}>📏 Cargar medidas de esta semana</button>;
  const sheet = open !== false && <MeasureSheet p={p} date={open || undefined} onClose={() => setOpen(false)} />;
  if (!ms.length)
    return (
      <>
        {header}
        <div className="card empty sub">Todavía no hay medidas. Cargá las primeras y desde la semana que viene vas a ver tu evolución en gráficos.</div>
        {sheet}
      </>
    );

  const withPh = ms.filter((m) => Object.values(m.photos || {}).some(Boolean));
  const a = withPh.find((m) => m.date === phA) || withPh[0];
  const b = withPh.find((m) => m.date === phB) || withPh[withPh.length - 1];

  return (
    <>
      {header}
      <div className="sub" style={{ marginBottom: 8 }}>Desde el {fmtDate(ms[0].date)} ({ms.length} registro{ms.length > 1 ? "s" : ""}). Tocá un gráfico para ver cada valor.</div>
      <div className="metrics">
        {MFIELDS.map(([k, l, u]) => {
          const pts = ms.filter((m) => m[k] != null).map((m) => ({ x: m.date, y: Number(m[k]) }));
          if (!pts.length) return <div className="metric" key={k}><div className="sub">{l}</div><div className="v muted">—</div></div>;
          const lv = pts[pts.length - 1].y;
          const d0 = pts.length > 1 ? lv - pts[0].y : null;
          const d1 = pts.length > 1 ? lv - pts[pts.length - 2].y : null;
          const dir = goodDir(k, p.goal);
          return (
            <div className="metric" key={k}>
              <div className="sub">{l}</div>
              <div className="v">{fmt1(lv)} <span style={{ fontSize: 13, color: "var(--ink2)", fontWeight: 500 }}>{u}</span></div>
              <div>{d0 != null ? <><Delta delta={d0} dir={dir} unit={u} /> <span className="muted">total</span></> : <span className="muted">primer registro</span>}</div>
              {d1 != null && <div><Delta delta={d1} dir={dir} unit={u} /> <span className="muted">semana</span></div>}
              {pts.length > 1 && <Chart pts={pts} unit={u} />}
            </div>
          );
        })}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h2>Fotos: antes y ahora</h2>
        {!withPh.length ? (
          <p className="sub">Sumá fotos (frente, perfil y espalda) cuando cargues medidas. Misma luz, misma hora y misma ropa para comparar mejor.</p>
        ) : (
          <>
            <div style={{ marginBottom: 10 }}><Seg value={pose} options={POSES} onChange={setPose} /></div>
            <div className="grid2" style={{ marginBottom: 8 }}>
              {[[a, setPhA, "antes"], [b, setPhB, "después"]].map(([m, set, lbl]) => (
                <select key={lbl as string} className="pick" aria-label={`Fecha ${lbl}`} value={(m as Measure).date} onChange={(e) => (set as (v: string) => void)(e.target.value)}
                  style={{ width: "100%", padding: "8px 10px", border: "1px solid var(--line)", borderRadius: 10, background: "var(--bg)" }}>
                  {withPh.map((x) => <option key={x.date} value={x.date}>{fmtDate(x.date)}</option>)}
                </select>
              ))}
            </div>
            <div className="photos">
              {[a, b].map((m, i) => {
                const src = photoUrl(m.photos?.[pose]);
                return (
                  <figure key={i}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {src ? <img src={src} alt={`${pose} ${fmtDate(m.date)}`} /> : <div className="ph-empty">{m.photos?.[pose] ? "Cargando…" : `Sin foto de ${pose}`}</div>}
                    <figcaption>{fmtDate(m.date)}{m.cintura != null ? ` · cintura ${fmt1(Number(m.cintura))} cm` : ""}</figcaption>
                  </figure>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="card">
        <details>
          <summary>Historial en tabla</summary>
          <div style={{ overflowX: "auto", marginTop: 8 }}>
            <table className="hist">
              <thead><tr><th>Fecha</th>{MFIELDS.map((f) => <th key={f[0]}>{f[1].split(" ")[0]}</th>)}<th /></tr></thead>
              <tbody>
                {ms.slice().reverse().map((m) => (
                  <tr key={m.date}>
                    <td>{fmtDate(m.date)}</td>
                    {MFIELDS.map((f) => <td key={f[0]}>{m[f[0]] != null ? fmt1(Number(m[f[0]])) : "—"}</td>)}
                    <td><button className="btn small ghost" onClick={() => setOpen(m.date)}>Editar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
      {sheet}
    </>
  );
}

export function MeasureSheet({ p, date, onClose }: { p: Profile; date?: string; onClose: () => void }) {
  const { measures, saveMeasure, deleteMeasure, saveProfile, uploadPhoto, photoUrl, toast } = useStore();
  const ms = measures.filter((m) => m.profile_id === p.id);
  const existing = date ? ms.find((m) => m.date === date) : undefined;
  const prev = ms.filter((m) => !date || m.date < date).pop();
  const [d, setD] = useState(date || today());
  const [vals, setVals] = useState<Record<string, string>>(() => {
    const o: Record<string, string> = {};
    for (const [k] of MFIELDS) {
      const v = existing ? existing[k] : prev?.[k] ?? (k === "peso" ? p.weight : null);
      o[k] = v != null ? String(v).replace(".", ",") : "";
    }
    return o;
  });
  const [photos, setPhotos] = useState<Measure["photos"]>(existing?.photos || {});
  const [preview, setPreview] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(0);
  const [confirmDel, setConfirmDel] = useState(false);

  const step = (k: MField, delta: number) => setVals((v) => ({ ...v, [k]: fmt1(Math.max(0, (num(v[k]) ?? 0) + delta)) }));

  const onPhoto = async (k: Pose, file?: File) => {
    if (!file) return;
    setBusy((b) => b + 1);
    setPreview((x) => ({ ...x, [k]: URL.createObjectURL(file) }));
    const path = await uploadPhoto(p.id, file);
    if (path) setPhotos((x) => ({ ...x, [k]: path }));
    else setPreview((x) => { const n = { ...x }; delete n[k]; return n; });
    setBusy((b) => b - 1);
  };

  const save = async () => {
    const m: Measure = { profile_id: p.id, date: d, photos };
    for (const [k] of MFIELDS) m[k] = num(vals[k]);
    if (await saveMeasure(m)) {
      if (m.peso != null && m.peso !== p.weight) saveProfile({ ...p, weight: m.peso });
      toast("Medidas guardadas ✓");
      onClose();
    }
  };

  return (
    <Sheet onClose={onClose}>
      <h2>Medidas de la semana</h2>
      <p className="sub">Arrancan con tus valores anteriores: solo ajustá con − / +. Medí en ayunas, misma hora.</p>
      <div className="field"><label htmlFor="m_date">Fecha</label><input id="m_date" type="date" value={d} disabled={!!existing} onChange={(e) => setD(e.target.value)} /></div>
      <div className="grid2">
        {MFIELDS.map(([k, l, u]) => (
          <div className="field" key={k}>
            <label htmlFor={`m_${k}`}>{l} <span className="muted">{u}{prev?.[k] != null && !existing ? ` · antes ${fmt1(Number(prev[k]))}` : ""}</span></label>
            <div className="step">
              <button type="button" aria-label="menos" onClick={() => step(k, -0.5)}>−</button>
              <input id={`m_${k}`} inputMode="decimal" value={vals[k]} onChange={(e) => setVals((v) => ({ ...v, [k]: e.target.value }))} />
              <button type="button" aria-label="más" onClick={() => step(k, 0.5)}>+</button>
            </div>
          </div>
        ))}
      </div>
      <div className="field">
        <label>Fotos (opcional)</label>
        <div className="phin">
          {POSES.map(([k, l]) => {
            const src = preview[k] || photoUrl(photos[k]);
            return (
              <label key={k}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {src && <img src={src} alt="" />}
                <span>{photos[k] ? "✓ " : "+ "}{l}</span>
                <input type="file" accept="image/*" onChange={(e) => onPhoto(k, e.target.files?.[0])} />
              </label>
            );
          })}
        </div>
      </div>
      <div className={existing ? "grid2" : ""}>
        {existing && (
          <button className="btn ghost" onClick={async () => { if (!confirmDel) return setConfirmDel(true); await deleteMeasure(p.id, existing.date); onClose(); }}>
            {confirmDel ? "¿Seguro? Tocá de nuevo" : "Borrar"}
          </button>
        )}
        <button className="btn block" disabled={busy > 0} onClick={save}>{busy > 0 ? "Subiendo fotos…" : "Guardar"}</button>
      </div>
    </Sheet>
  );
}

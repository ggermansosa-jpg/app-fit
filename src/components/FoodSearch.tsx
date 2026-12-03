"use client";

import { useEffect, useRef, useState } from "react";
import { SLOTS, type SlotKey } from "@/lib/data";
import { forGrams, localHits, norm, SOURCE_LABEL, type FoodHit } from "@/lib/foodSearch";
import type { Profile } from "@/lib/fit";
import { num, today } from "@/lib/format";
import { useStore } from "./Store";
import { Sheet } from "./ui";

const SLOT_OPTS: [SlotKey | "extra", string][] = [...SLOTS, ["extra", "Extra / snack"]];

function defaultSlot(): SlotKey | "extra" {
  const h = new Date().getHours();
  if (h < 11) return "desayuno";
  if (h < 15) return "almuerzo";
  if (h < 19) return "merienda";
  return "cena";
}

export function FoodSearch({ p, onClose }: { p: Profile; onClose: () => void }) {
  const { foods, rememberFood, saveDay, toast } = useStore();
  const [q, setQ] = useState("");
  const [remote, setRemote] = useState<FoodHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sel, setSel] = useState<FoodHit | null>(null);
  const [grams, setGrams] = useState("100");
  const [slot, setSlot] = useState<SlotKey | "extra">(defaultSlot);
  const [manual, setManual] = useState(false);
  const reqId = useRef(0);

  // Búsqueda externa con una pequeña espera mientras se escribe
  useEffect(() => {
    const term = q.trim();
    if (term.length < 3) return;
    const id = ++reqId.current;
    const t = setTimeout(async () => {
      setLoading(true);
      setFailed(false);
      try {
        const r = await fetch(`/api/alimentos?q=${encodeURIComponent(term)}`);
        const d = await r.json();
        if (id === reqId.current) setRemote(d.results || []);
      } catch {
        if (id === reqId.current) { setRemote([]); setFailed(true); }
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    }, 450);
    return () => clearTimeout(t);
  }, [q]);

  const term = norm(q);
  const words = term.split(/\s+/).filter(Boolean);
  const recent = foods.filter((f) => !words.length || words.every((w) => norm(`${f.name} ${f.brand || ""}`).includes(w))).slice(0, words.length ? 8 : 12);
  const local = words.length ? localHits(q) : [];
  const seen = new Set(recent.map((x) => x.id));
  const list = [...recent, ...local.filter((x) => !seen.has(x.id)), ...(term.length >= 3 ? remote.filter((x) => !seen.has(x.id)) : [])];

  const pick = (h: FoodHit & { last_g?: number | null }) => {
    setSel(h);
    setGrams(String(h.last_g || 100));
  };

  const g = num(grams) || 0;
  const add = () => {
    if (!sel || g <= 0) return toast("Poné los gramos.");
    saveDay(p.id, today(), (d) => {
      d.extras = [...(d.extras || []), { id: `${Date.now()}`, name: sel.name + (sel.brand ? ` (${sel.brand})` : ""), g, k: sel.k, p: sel.p, c: sel.c, f: sel.f, slot }];
    });
    rememberFood(sel, g);
    toast(`Agregado: ${Math.round(forGrams(sel, g).k)} kcal`);
    onClose();
  };

  if (manual) return <ManualFood onBack={() => setManual(false)} onDone={(h) => { setManual(false); pick(h); }} />;

  return (
    <Sheet onClose={onClose}>
      {!sel ? (
        <>
          <h2>Buscar alimento</h2>
          <p className="sub">Escribí qué comiste: &quot;mix frutos secos&quot;, &quot;yogur Ser&quot;, &quot;banana&quot;…</p>
          <div className="field" style={{ marginBottom: 6 }}>
            <input type="text" autoFocus placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar alimento" />
          </div>
          {!words.length && recent.length > 0 && <div className="muted" style={{ margin: "8px 0 2px" }}>Recientes</div>}
          <div className="foods">
            {list.map((h) => (
              <button key={h.id} className="food" onClick={() => pick(h)}>
                <div className="fn">{h.name}{h.brand && <span className="muted"> · {h.brand}</span>}</div>
                {h.en && <div className="muted" style={{ fontSize: 11.5 }}>{h.en}</div>}
                <div className="muted">
                  {Math.round(h.k)} kcal · P {h.p} · C {h.c} · G {h.f} <span className="src">por 100 g · {SOURCE_LABEL[h.source]}{h.ar ? " 🇦🇷" : ""}</span>
                </div>
              </button>
            ))}
          </div>
          {term.length >= 3 && loading && <p className="muted">Buscando en Open Food Facts y USDA…</p>}
          {term.length >= 3 && !loading && !list.length && <p className="muted">{failed ? "No se pudo buscar. Revisá la conexión." : "Sin resultados. Probá con otra palabra o cargalo a mano."}</p>}
          {words.length > 0 && term.length < 3 && !list.length && <p className="muted">Seguí escribiendo…</p>}
          <button className="linkbtn" onClick={() => setManual(true)}>+ Cargar a mano (desde la etiqueta)</button>
        </>
      ) : (
        <>
          <button className="linkbtn" onClick={() => setSel(null)}>← Volver</button>
          <h2 style={{ marginTop: 4 }}>{sel.name}</h2>
          {sel.brand && <div className="sub">{sel.brand}</div>}
          <div className="field">
            <label htmlFor="fs_g">¿Cuántos gramos?</label>
            <div className="step">
              <button type="button" aria-label="menos" onClick={() => setGrams(String(Math.max(0, g - 10)))}>−</button>
              <input id="fs_g" inputMode="decimal" value={grams} onChange={(e) => setGrams(e.target.value)} />
              <button type="button" aria-label="más" onClick={() => setGrams(String(g + 10))}>+</button>
            </div>
            <div className="chips" style={{ marginTop: 8 }}>
              {[15, 30, 50, 100, 150, 200].map((x) => (
                <button key={x} type="button" className={`chip ${g === x ? "on" : ""}`} onClick={() => setGrams(String(x))}>{x} g</button>
              ))}
            </div>
          </div>
          <MacroLine h={sel} g={g} />
          <div className="field">
            <label>¿En qué comida?</label>
            <div className="chips">
              {SLOT_OPTS.map(([k, l]) => <button key={k} type="button" className={`chip ${slot === k ? "on" : ""}`} onClick={() => setSlot(k)}>{l}</button>)}
            </div>
          </div>
          <button className="btn block" onClick={add}>Agregar a hoy</button>
          <p className="muted" style={{ marginTop: 8 }}>Fuente: {SOURCE_LABEL[sel.source]}. Los datos de Open Food Facts los cargan usuarios: si algo no cierra, compará con la etiqueta.</p>
        </>
      )}
    </Sheet>
  );
}

function MacroLine({ h, g }: { h: FoodHit; g: number }) {
  const t = forGrams(h, g);
  return (
    <div className="card" style={{ background: "var(--bg)", margin: "4px 0 8px" }}>
      <div className="big" style={{ fontSize: 26 }}>{Math.round(t.k)} <span style={{ fontSize: 14, fontWeight: 600, color: "var(--ink2)" }}>kcal</span></div>
      <div className="row" style={{ gap: 14, marginTop: 4 }}>
        <span><b style={{ color: "var(--p)" }}>P</b> {t.p.toFixed(1)} g</span>
        <span><b style={{ color: "var(--c)" }}>C</b> {t.c.toFixed(1)} g</span>
        <span><b style={{ color: "var(--f)" }}>G</b> {t.f.toFixed(1)} g</span>
      </div>
    </div>
  );
}

function ManualFood({ onBack, onDone }: { onBack: () => void; onDone: (h: FoodHit) => void }) {
  const [v, setV] = useState({ name: "", brand: "", k: "", p: "", c: "", f: "" });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV((x) => ({ ...x, [k]: e.target.value }));
  const ok = v.name.trim() && num(v.k) != null && num(v.p) != null && num(v.c) != null && num(v.f) != null;
  const field = (k: "k" | "p" | "c" | "f", l: string) => (
    <div className="field"><label htmlFor={`mf_${k}`}>{l}</label><input id={`mf_${k}`} type="number" inputMode="decimal" value={v[k]} onChange={set(k)} /></div>
  );
  return (
    <Sheet onClose={onBack}>
      <button className="linkbtn" onClick={onBack}>← Volver</button>
      <h2 style={{ marginTop: 4 }}>Cargar alimento a mano</h2>
      <p className="sub">Copiá los valores de la etiqueta <b>cada 100 g</b>. Queda guardado en Recientes.</p>
      <div className="field"><label htmlFor="mf_name">Nombre</label><input id="mf_name" type="text" value={v.name} onChange={set("name")} placeholder="Ej: Mix de frutos secos" /></div>
      <div className="field"><label htmlFor="mf_brand">Marca (opcional)</label><input id="mf_brand" type="text" value={v.brand} onChange={set("brand")} /></div>
      <div className="grid2">{field("k", "Calorías (kcal)")}{field("p", "Proteínas (g)")}{field("c", "Carbohidratos (g)")}{field("f", "Grasas (g)")}</div>
      <button className="btn block" disabled={!ok} onClick={() => onDone({ id: `mio:${norm(v.name)}:${norm(v.brand)}`, name: v.name.trim(), brand: v.brand.trim() || undefined, source: "mio", k: num(v.k)!, p: num(v.p)!, c: num(v.c)!, f: num(v.f)! })}>
        Continuar
      </button>
    </Sheet>
  );
}

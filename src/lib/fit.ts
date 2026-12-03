// Lógica de la app: calorías (Mifflin-St Jeor), plan de comidas, evento nocturno y rutinas.
import { EQUIP, EVENTS, FOCUS_ADD, FOODS, MEALS, PAT, SESS, SLOTS, SPLIT, SPLITS, WEEK, type MealTpl, type SlotKey } from "./data";
import { num, parseYmd } from "./format";

export type Goal = "perder" | "recomp" | "mantener" | "ganar";

export type ProfileData = {
  sex?: "f" | "m";
  age?: number | null;
  height?: number | null;
  weight?: number | null;
  activity?: number;
  goal?: Goal;
  /** Déficit (negativo) o superávit (positivo) en % */
  adj?: number | null;
  place?: "casa" | "gym";
  days?: number[];
  equipment?: string[];
  focus?: string[];
  /** Ejercicio elegido por patrón de movimiento */
  swaps?: Record<string, string>;
  /** Últimos kg usados por ejercicio */
  lastW?: Record<string, number>;
};
export type Profile = ProfileData & { id: string; name: string; created_at?: string };

export type DayEvent = { items: string[]; custom?: number | null; customName?: string };
export type Workout = { session: string; checks: Record<string, boolean>; w: Record<string, number | null>; done?: boolean };
export type DayData = {
  event?: DayEvent | null;
  choice?: Partial<Record<SlotKey, number>>;
  eaten?: Partial<Record<SlotKey, boolean>>;
  workout?: Workout;
  /** Alimentos sueltos cargados con el buscador (valores cada 100 g + gramos) */
  extras?: Extra[];
};
export type Extra = { id: string; name: string; g: number; k: number; p: number; c: number; f: number; slot: SlotKey | "extra" };

export const MFIELDS = [
  ["peso", "Peso", "kg"],
  ["cintura", "Cintura", "cm"],
  ["cadera", "Cadera", "cm"],
  ["espalda", "Espalda", "cm"],
  ["brazos", "Brazos", "cm"],
  ["cuadriceps", "Cuádriceps", "cm"],
  ["piernas", "Piernas (pantorrilla)", "cm"],
] as const;
export type MField = (typeof MFIELDS)[number][0];
export type Pose = "frente" | "perfil" | "espalda";
export type Measure = { profile_id: string; date: string; photos: Partial<Record<Pose, string>> } & Partial<Record<MField, number | null>>;

export const ACT: [number, string][] = [
  [1.2, "Sedentaria (oficina, poco movimiento)"],
  [1.375, "Ligera (entreno 1-3 días)"],
  [1.55, "Moderada (entreno 3-5 días)"],
  [1.725, "Alta (entreno 6-7 días o trabajo físico)"],
];
export const GOALS: Record<Goal, { n: string; adj: number; pk: number; rec: string }> = {
  perder: { n: "Perder grasa", adj: -0.2, pk: 2.0, rec: "Recomendado: −15 a −20%. Más de −25% cuesta sostenerlo y se pierde músculo." },
  recomp: { n: "Recomposición", adj: -0.1, pk: 2.2, rec: "Recomendado: −5 a −10%. Déficit chico + proteína alta + entreno de fuerza." },
  mantener: { n: "Mantener", adj: 0, pk: 1.8, rec: "Recomendado: 0%." },
  ganar: { n: "Ganar músculo", adj: 0.1, pk: 1.9, rec: "Recomendado: +5 a +10% para ganar con poca grasa." },
};

export function bmrOf(sex: string | undefined, w: number, h: number, a: number) {
  return 10 * w + 6.25 * h - 5 * a + (sex === "m" ? 5 : -161);
}

export function currentWeight(p: Profile, measures: Measure[]) {
  const ms = measures.filter((m) => m.profile_id === p.id && num(m.peso) != null).sort((a, b) => (a.date < b.date ? -1 : 1));
  return ms.length ? Number(ms[ms.length - 1].peso) : num(p.weight) || 70;
}

export type Targets = ReturnType<typeof targets>;
export function targets(p: Profile, measures: Measure[]) {
  const w = currentWeight(p, measures);
  const h = num(p.height) || 165;
  const a = num(p.age) || 30;
  const bmr = bmrOf(p.sex, w, h, a);
  const tdee = bmr * (Number(p.activity) || 1.375);
  const g = GOALS[p.goal || "recomp"] || GOALS.recomp;
  const adj = p.adj != null && isFinite(p.adj) ? p.adj / 100 : g.adj;
  let kcal = Math.round((tdee * (1 + adj)) / 10) * 10;
  kcal = Math.max(kcal, p.sex === "m" ? 1500 : 1200);
  const prot = Math.round(g.pk * w);
  const fat = Math.round(Math.max(0.8 * w, (kcal * 0.25) / 9));
  const carb = Math.max(50, Math.round((kcal - prot * 4 - fat * 9) / 4));
  return { w, bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, p: prot, f: fat, c: carb, goal: g, adj };
}

type Macro = { p: number; c: number; f: number };
export type MealItemOut = { k: string; g: number };
export type SolvedMeal = { n: string; items: MealItemOut[]; tot: Macro & { k: number } };

/** Ajusta los gramos de una plantilla para acercarse al objetivo de macros (descenso por coordenadas con límites). */
export function solveMeal(tpl: MealTpl, tgt: Macro): SolvedMeal {
  type V = { k: string; min: number; max: number; g: number };
  const vars: V[] = [];
  const fixed: { k: string; g: number }[] = [];
  for (const it of tpl.it) {
    if (it.length === 2) fixed.push({ k: it[0], g: it[1] });
    else vars.push({ k: it[0], min: it[1], max: it[2], g: (it[1] + it[2]) / 2 });
  }
  const W = [1.4 * 4, 4, 9]; // proteína pesa un poco más
  const vec = (k: string, g: number) => {
    const F = FOODS[k];
    return [(F.p * g) / 100 * W[0], (F.c * g) / 100 * W[1], (F.f * g) / 100 * W[2]];
  };
  const T = [tgt.p * W[0], tgt.c * W[1], tgt.f * W[2]];
  const cur = [0, 0, 0];
  const add = (v: number[], s: number) => { for (let i = 0; i < 3; i++) cur[i] += v[i] * s; };
  fixed.forEach((x) => add(vec(x.k, x.g), 1));
  vars.forEach((x) => add(vec(x.k, x.g), 1));
  for (let it = 0; it < 80; it++) {
    for (const x of vars) {
      const a = vec(x.k, 1);
      const aa = a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
      if (!aa) continue;
      add(a, -x.g);
      const r = [T[0] - cur[0], T[1] - cur[1], T[2] - cur[2]];
      const g = Math.min(x.max, Math.max(x.min, (a[0] * r[0] + a[1] * r[1] + a[2] * r[2]) / aa));
      x.g = g;
      add(a, g);
    }
  }
  const order = tpl.it.map((x) => x[0]);
  const items = [...vars, ...fixed]
    .map((x) => {
      const F = FOODS[x.k];
      let g = x.g;
      if (F.u && ["huevo", "wrap", "galletas", "claras"].includes(x.k)) g = Math.round(g / F.u[0]) * F.u[0];
      else if (["aceite", "mani", "whey", "nueces"].includes(x.k)) g = Math.round(g);
      else g = Math.round(g / 5) * 5;
      return { k: x.k, g };
    })
    .filter((x) => x.g > 0)
    .sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k));
  const tot = items.reduce(
    (t, x) => {
      const F = FOODS[x.k];
      t.p += (F.p * x.g) / 100; t.c += (F.c * x.g) / 100; t.f += (F.f * x.g) / 100; t.k += (F.k * x.g) / 100;
      return t;
    },
    { p: 0, c: 0, f: 0, k: 0 },
  );
  return { n: tpl.n, items, tot };
}

export function unitHint(k: string, g: number) {
  const F = FOODS[k];
  if (!F.u) return "";
  const n = g / F.u[0];
  if (n < 0.5) return "";
  const r = Math.round(n * 2) / 2;
  return ` · ${r.toLocaleString("es-AR")} ${F.u[1]}${r > 1 ? "s" : ""}`;
}

export type EventTotals = { kcal: number; p: number; c: number; f: number; labels: string[] };
export function eventTotals(ev?: DayEvent | null): EventTotals {
  const t: EventTotals = { kcal: 0, p: 0, c: 0, f: 0, labels: [] };
  if (!ev) return t;
  for (const k of ev.items || []) {
    const e = EVENTS.find((x) => x.k === k);
    if (e) { t.kcal += e.kcal; t.p += e.p; t.c += e.c; t.f += e.f; t.labels.push(`${e.e} ${e.n}`); }
  }
  const ck = num(ev.custom);
  if (ck) {
    t.kcal += ck; t.p += (ck * 0.15) / 4; t.c += (ck * 0.45) / 4; t.f += (ck * 0.4) / 9;
    t.labels.push(`🍽️ ${ev.customName || "Otro"} (${ck} kcal)`);
  }
  return t;
}

export type PlanMeal = { s: SlotKey; label: string; event?: false; idx: number } & SolvedMeal;
export type Plan = { T: Targets; ev: EventTotals | null; meals: (PlanMeal | { s: SlotKey; label: string; event: true })[]; over: number };

export function dayPlan(p: Profile, profileIndex: number, date: string, day: DayData, measures: Measure[]): Plan {
  const T = targets(p, measures);
  const ev = day.event ? eventTotals(day.event) : null;
  const hasEv = !!ev && ev.kcal > 0;
  const plan: Plan = { T, ev: hasEv ? ev : null, meals: [], over: 0 };
  const slotT: Partial<Record<SlotKey, Macro>> = {};
  if (!hasEv) {
    for (const [s] of SLOTS) slotT[s] = { p: T.p * SPLIT[s], c: T.c * SPLIT[s], f: T.f * SPLIT[s] };
  } else {
    // Proteína alta, grasa y carbos bajan para hacerle lugar al evento
    const remK = T.kcal - ev!.kcal;
    const P = Math.max(T.p - ev!.p, T.p * 0.7);
    const F = Math.max(T.f - ev!.f, Math.min(25, T.f * 0.4));
    const C = Math.max(30, (remK - P * 4 - F * 9) / 4);
    const sp: Partial<Record<SlotKey, number>> = { desayuno: 0.3, almuerzo: 0.45, merienda: 0.25 };
    for (const s of Object.keys(sp) as SlotKey[]) slotT[s] = { p: P * sp[s]!, c: C * sp[s]!, f: F * sp[s]! };
  }
  const d = parseYmd(date);
  const doy = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 864e5);
  SLOTS.forEach(([s, label], i) => {
    if (hasEv && s === "cena") { plan.meals.push({ s, label, event: true }); return; }
    const opts = MEALS[s];
    const base = (doy + i * 2 + Math.max(0, profileIndex)) % opts.length;
    const ch = day.choice?.[s];
    const idx = (ch != null ? ch : base) % opts.length;
    plan.meals.push({ s, label, idx, ...solveMeal(opts[idx], slotT[s]!) });
  });
  if (hasEv) plan.over = Math.round(plan.meals.reduce((t, m) => t + ("tot" in m ? m.tot.k : 0), 0) + ev!.kcal - T.kcal);
  return plan;
}

/* ================= Entrenamiento ================= */
export function equipSet(p: Profile) {
  return p.place === "gym" ? new Set(["gym", ...EQUIP.map((e) => e[0])]) : new Set(p.equipment || []);
}
export function exOptions(p: Profile, pat: string) {
  const eq = equipSet(p);
  return PAT[pat].ex.filter((e) => e[1].every((r) => eq.has(r)));
}
export function sessionList(p: Profile) {
  const d = (p.days || []).length || 3;
  return SPLITS[Math.min(6, Math.max(1, d))];
}
export function todaySession(p: Profile, date: string) {
  const dow = parseYmd(date).getDay();
  const days = WEEK.filter((d) => (p.days || []).includes(d));
  const list = sessionList(p);
  const i = days.indexOf(dow);
  if (i >= 0) return { key: list[i % list.length], training: true };
  let nextIdx = 0;
  const wi = WEEK.indexOf(dow);
  for (let s = 1; s <= 7; s++) {
    const j = days.indexOf(WEEK[(wi + s) % 7]);
    if (j >= 0) { nextIdx = j % list.length; break; }
  }
  return { key: list[nextIdx], training: false };
}

export type PlannedExercise = { pt: string; name: string; tip: string; sets: number; reps: string; rest: number; focus: boolean; load: boolean; alts: number };
export function buildSession(p: Profile, key: string): PlannedExercise[] {
  const focus = new Set(p.focus || []);
  let pats = [...SESS[key].p];
  const sessMuscles = new Set(pats.flatMap((x) => PAT[x].m));
  focus.forEach((m) => {
    const add = ([] as string[]).concat(FOCUS_ADD[m] || []);
    if (m === "abdomen" || sessMuscles.has(m)) add.forEach((a) => { if (!pats.includes(a)) pats.push(a); });
  });
  const rank = (pt: string) => (PAT[pt].cmp ? 0 : 2) + (PAT[pt].m.some((m) => focus.has(m)) ? 0 : 1);
  pats = pats.map((pt, i) => ({ pt, i })).sort((a, b) => rank(a.pt) - rank(b.pt) || a.i - b.i).map((x) => x.pt).slice(0, 8);
  const goal = p.goal || "recomp";
  const out: PlannedExercise[] = [];
  for (const pt of pats) {
    const opts = exOptions(p, pt);
    if (!opts.length) continue;
    const sw = p.swaps?.[pt];
    const ex = opts.find((o) => o[0] === sw) || opts[0];
    const isF = PAT[pt].m.some((m) => focus.has(m));
    const bw = ex[1].length === 0 || (ex[1].length === 1 && ex[1][0] === "bandas");
    let sets = 3;
    if (isF) sets = 4;
    else if (focus.size && !PAT[pt].cmp) sets = 2;
    let reps = PAT[pt].cmp ? (goal === "perder" ? "8-12" : "6-10") : "10-15";
    if (p.place !== "gym" && !bw && PAT[pt].cmp && ["squat", "hinge", "lunge", "glute"].includes(pt)) reps = "12-15 · bajada en 3 s";
    if (bw) reps = PAT[pt].cmp ? "12-20" : "15-20";
    if (pt === "core") reps = ex[0] === "Plancha" ? "30-45 s" : "10-12";
    const rest = PAT[pt].cmp ? (bw ? 60 : 90) : 60;
    out.push({ pt, name: ex[0], tip: ex[2], sets, reps, rest, focus: isF, load: !bw, alts: opts.length });
  }
  return out;
}

/** Para cada medida: 1 = subir es bueno, -1 = bajar es bueno, 0 = neutro (según el objetivo) */
export function goodDir(field: MField, goal?: Goal) {
  if (field === "cintura") return -1;
  if (field === "peso") return goal === "ganar" ? 1 : goal === "mantener" || goal === "recomp" ? 0 : -1;
  if (field === "cadera") return goal === "perder" ? -1 : 0;
  return goal === "perder" ? 0 : 1;
}

"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { sb, supabaseConfigured } from "@/lib/supabase";
import { MFIELDS, type DayData, type Measure, type Profile, type ProfileData } from "@/lib/fit";
import { ymd } from "@/lib/format";
import type { FoodHit } from "@/lib/foodSearch";

export type Household = { id: string; name: string; invite_code: string };
export type Member = { user_id: string; household_id: string; display_name: string };

type Ctx = {
  session: Session;
  me: Member;
  household: Household;
  members: Member[];
  profiles: Profile[];
  measures: Measure[];
  pid: string | null;
  setPid: (id: string) => void;
  getDay: (pid: string, date: string) => DayData;
  saveDay: (pid: string, date: string, fn: (d: DayData) => void) => void;
  saveProfile: (p: Profile) => void;
  createProfile: (name: string, data: ProfileData) => Promise<string | null>;
  saveMeasure: (m: Measure) => Promise<boolean>;
  deleteMeasure: (pid: string, date: string) => Promise<void>;
  uploadPhoto: (pid: string, file: File) => Promise<string | null>;
  photoUrl: (path?: string) => string | null;
  /** Alimentos usados antes (más recientes primero), con los últimos gramos */
  foods: (FoodHit & { last_g?: number | null })[];
  rememberFood: (h: FoodHit, g: number) => void;
  toast: (msg: string) => void;
  reload: () => Promise<void>;
};

const StoreCtx = createContext<Ctx | null>(null);
export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore fuera de Store");
  return c;
}

const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o ?? {}));
const toProfile = (r: { id: string; name: string; data: ProfileData; created_at: string }): Profile => ({ ...(r.data || {}), id: r.id, name: r.name, created_at: r.created_at });
const toMeasure = (r: Record<string, unknown>): Measure => {
  const m = { profile_id: r.profile_id as string, date: r.date as string, photos: (r.photos as Measure["photos"]) || {} } as Measure;
  for (const [k] of MFIELDS) m[k] = r[k] == null ? null : Number(r[k]);
  return m;
};

async function compressImage(file: File, maxSide: number, q: number): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const sc = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement("canvas");
    cv.width = Math.round(img.naturalWidth * sc);
    cv.height = Math.round(img.naturalHeight * sc);
    cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
    return await new Promise<Blob>((r, rej) => cv.toBlob((b) => (b ? r(b) : rej(new Error("No se pudo procesar la foto"))), "image/jpeg", q));
  } finally {
    URL.revokeObjectURL(url);
  }
}

type State = "loading" | "nosession" | "nomember" | "ready" | "error";

export function Store({ children, auth, welcome }: { children: ReactNode; auth: ReactNode; welcome: (reload: () => Promise<void>) => ReactNode }) {
  const [state, setState] = useState<State>("loading");
  const [error, setError] = useState("");
  const [base, setBase] = useState<{ session: Session; me: Member; household: Household; members: Member[] } | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [measures, setMeasures] = useState<Measure[]>([]);
  const [foods, setFoods] = useState<(FoodHit & { last_g?: number | null })[]>([]);
  const [days, setDays] = useState<Record<string, DayData>>({});
  const [pid, setPidState] = useState<string | null>(() => {
    try { return typeof window === "undefined" ? null : localStorage.getItem("appfit_pid"); } catch { return null; }
  });
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState("");
  const queues = useRef<Record<string, Promise<unknown>>>({});
  const daysRef = useRef(days);
  useEffect(() => { daysRef.current = days; }, [days]);
  const requested = useRef(new Set<string>());

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((m) => (m === msg ? "" : m)), 2600);
  }, []);

  const load = useCallback(async () => {
    if (!supabaseConfigured()) {
      setError("Falta configurar NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.");
      return setState("error");
    }
    const { data: s } = await sb().auth.getSession();
    const session = s.session;
    if (!session) return setState("nosession");
    const { data: me } = await sb().from("members").select("*").eq("user_id", session.user.id).maybeSingle();
    if (!me) return setState("nomember");
    const cutoff = ymd(new Date(Date.now() - 90 * 864e5));
    const [hh, mem, prof, meas, dys] = await Promise.all([
      sb().from("households").select("*").single(),
      sb().from("members").select("*").order("created_at"),
      sb().from("profiles").select("*").order("created_at"),
      sb().from("measures").select("*").order("date"),
      sb().from("days").select("profile_id,date,data").gte("date", cutoff),
    ]);
    const err = [hh, mem, prof, meas, dys].find((r) => r.error)?.error;
    if (err) { setError(err.message); return setState("error"); }
    setBase({ session, me: me as Member, household: hh.data as Household, members: mem.data as Member[] });
    setProfiles((prof.data || []).map(toProfile));
    setMeasures((meas.data || []).map(toMeasure));
    const d: Record<string, DayData> = {};
    for (const r of dys.data || []) d[`${r.profile_id}_${r.date}`] = r.data as DayData;
    setDays(d);
    // Recientes: si la tabla todavía no existe (falta correr 0002_alimentos.sql) se ignora
    const fr = await sb().from("foods").select("*").order("last_used", { ascending: false }).limit(60);
    setFoods(
      (fr.data || []).map((r) => ({ id: r.id, name: r.name, brand: r.brand || undefined, source: "mio" as const, k: Number(r.k), p: Number(r.p), c: Number(r.c), f: Number(r.f), last_g: r.last_g == null ? null : Number(r.last_g), uses: r.uses })),
    );
    setState("ready");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    if (!supabaseConfigured()) return;
    const { data: sub } = sb().auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") load();
    });
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const setPid = useCallback((id: string) => {
    setPidState(id);
    try { localStorage.setItem("appfit_pid", id); } catch {}
  }, []);

  /** Escribe de a una vez por registro, en orden */
  const enqueue = useCallback((key: string, fn: () => PromiseLike<{ error: { message: string } | null }>) => {
    const prev = queues.current[key] || Promise.resolve();
    const next = prev.then(async () => {
      const { error } = await fn();
      if (error) toast("No se pudo guardar. Revisá la conexión.");
    });
    queues.current[key] = next.catch(() => {});
    return next;
  }, [toast]);

  const getDay = useCallback((p: string, date: string) => days[`${p}_${date}`] || {}, [days]);

  const saveDay = useCallback((p: string, date: string, fn: (d: DayData) => void) => {
    const key = `${p}_${date}`;
    const d = clone(daysRef.current[key] || {});
    fn(d);
    daysRef.current = { ...daysRef.current, [key]: d };
    setDays(daysRef.current);
    enqueue("day:" + key, () => sb().from("days").upsert({ profile_id: p, date, data: d, updated_at: new Date().toISOString() }));
  }, [enqueue]);

  const saveProfile = useCallback((p: Profile) => {
    setProfiles((list) => list.map((x) => (x.id === p.id ? p : x)));
    const { id, name, created_at, ...data } = p;
    void created_at;
    enqueue("profile:" + id, () => sb().from("profiles").update({ name, data }).eq("id", id));
  }, [enqueue]);

  const createProfile = useCallback(async (name: string, data: ProfileData) => {
    const { data: row, error } = await sb().from("profiles").insert({ name, data }).select().single();
    if (error || !row) { toast("No se pudo crear el perfil."); return null; }
    setProfiles((l) => [...l, toProfile(row)]);
    setPid(row.id);
    return row.id as string;
  }, [toast, setPid]);

  const saveMeasure = useCallback(async (m: Measure) => {
    const { error } = await sb().from("measures").upsert({ ...m });
    if (error) { toast("No se pudieron guardar las medidas."); return false; }
    setMeasures((l) => [...l.filter((x) => !(x.profile_id === m.profile_id && x.date === m.date)), m].sort((a, b) => (a.date < b.date ? -1 : 1)));
    return true;
  }, [toast]);

  const deleteMeasure = useCallback(async (p: string, date: string) => {
    const m = measures.find((x) => x.profile_id === p && x.date === date);
    const { error } = await sb().from("measures").delete().eq("profile_id", p).eq("date", date);
    if (error) return toast("No se pudo borrar.");
    const paths = Object.values(m?.photos || {}).filter(Boolean) as string[];
    if (paths.length) await sb().storage.from("fotos").remove(paths);
    setMeasures((l) => l.filter((x) => !(x.profile_id === p && x.date === date)));
  }, [measures, toast]);

  const uploadPhoto = useCallback(async (p: string, file: File) => {
    if (!base) return null;
    try {
      const blob = await compressImage(file, 1400, 0.82);
      const path = `${base.household.id}/${p}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await sb().storage.from("fotos").upload(path, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      const { data } = await sb().storage.from("fotos").createSignedUrl(path, 3600);
      if (data?.signedUrl) setUrls((u) => ({ ...u, [path]: data.signedUrl }));
      return path;
    } catch {
      toast("No se pudo subir la foto.");
      return null;
    }
  }, [base, toast]);

  // Pide URLs firmadas (1 h) para las fotos guardadas, en lote
  useEffect(() => {
    if (state !== "ready") return;
    const need = measures.flatMap((m) => Object.values(m.photos || {})).filter((p): p is string => !!p && !requested.current.has(p));
    if (!need.length) return;
    need.forEach((p) => requested.current.add(p));
    sb().storage.from("fotos").createSignedUrls(need, 3600).then(({ data }) => {
      const o: Record<string, string> = {};
      for (const r of data || []) if (r.signedUrl && r.path) o[r.path] = r.signedUrl;
      setUrls((u) => ({ ...u, ...o }));
    });
  }, [measures, state]);

  const rememberFood = useCallback((h: FoodHit, g: number) => {
    const prev = foods.find((x) => x.id === h.id);
    const row = { ...h, source: "mio" as const, last_g: g };
    setFoods((l) => [row, ...l.filter((x) => x.id !== h.id)]);
    // Sin aviso si falla: los recientes son opcionales (la tabla sale de 0002_alimentos.sql)
    void Promise.resolve(
      sb().from("foods").upsert({
        id: h.id, name: h.name, brand: h.brand ?? null, source: h.source === "mio" ? "mio" : h.source,
        k: h.k, p: h.p, c: h.c, f: h.f, last_g: g, uses: ((prev as { uses?: number } | undefined)?.uses || 0) + 1, last_used: new Date().toISOString(),
      }),
    );
  }, [foods]);

  const photoUrl = useCallback((path?: string) => (path ? urls[path] || null : null), [urls]);

  if (state === "loading") return <div className="empty sub" style={{ paddingTop: 80 }}>Cargando…</div>;
  if (state === "error")
    return (
      <div className="auth" style={{ textAlign: "center" }}>
        <h2>No se pudo conectar</h2>
        <p className="sub">{error}</p>
        <button className="btn" onClick={load}>Reintentar</button>
      </div>
    );
  if (state === "nosession") return <>{auth}</>;
  if (state === "nomember" || !base) return <>{welcome(load)}</>;

  const current = profiles.find((p) => p.id === pid)?.id ?? profiles[0]?.id ?? null;
  return (
    <StoreCtx.Provider
      value={{ ...base, profiles, measures, pid: current, setPid, getDay, saveDay, saveProfile, createProfile, saveMeasure, deleteMeasure, uploadPhoto, photoUrl, foods, rememberFood, toast, reload: load }}
    >
      {children}
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </StoreCtx.Provider>
  );
}

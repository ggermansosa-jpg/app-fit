// Busca alimentos en bases públicas gratuitas y devuelve valores por 100 g:
// - Open Food Facts (productos envasados, muchos argentinos, sin clave)
// - USDA FoodData Central (alimentos genéricos; usa USDA_API_KEY o la clave pública DEMO_KEY)
import { NextResponse } from "next/server";
import { toEnglish } from "@/lib/foodSearch";
import { usdaToEs } from "@/lib/usdaEs";
import type { FoodHit } from "@/lib/foodSearch";

const UA = "AppFit/1.0 (app personal de nutricion)";

async function getJson(url: string, ms = 7000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": UA, Accept: "application/json" }, next: { revalidate: 86400 } });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

const n = (v: unknown) => {
  const x = typeof v === "string" ? parseFloat(v) : (v as number);
  return typeof x === "number" && isFinite(x) ? x : null;
};

type OffProduct = { code?: string; product_name?: string; product_name_es?: string; brands?: string | string[]; countries_tags?: string[]; nutriments?: Record<string, unknown> };

async function searchOff(q: string): Promise<FoodHit[]> {
  // Buscador nuevo (search-a-licious); si no responde, el buscador clásico
  const sal = await getJson(
    "https://search.openfoodfacts.org/search?" +
      new URLSearchParams({ q, langs: "es", page_size: "30", fields: "code,product_name,product_name_es,brands,countries_tags,nutriments" }),
    5000,
  );
  let products: OffProduct[] = sal?.hits || [];
  if (!products.length) {
    const d = await getJson(classicUrl(q));
    products = d?.products || [];
  }
  return parseOff(products);
}

function classicUrl(q: string) {
  return (
    "https://world.openfoodfacts.org/cgi/search.pl?" +
    new URLSearchParams({
      search_terms: q,
      search_simple: "1",
      action: "process",
      json: "1",
      page_size: "30",
      lc: "es",
      fields: "code,product_name,product_name_es,brands,countries_tags,nutriments",
    })
  );
}

function parseOff(products: OffProduct[]): FoodHit[] {
  const out: FoodHit[] = [];
  for (const p of products) {
    const nu = p.nutriments || {};
    let k = n(nu["energy-kcal_100g"]);
    const kj = n(nu["energy_100g"]);
    if (k == null && kj != null) k = kj / 4.184;
    const pr = n(nu["proteins_100g"]), c = n(nu["carbohydrates_100g"]), f = n(nu["fat_100g"]);
    const name = (p.product_name_es || p.product_name || "").trim();
    if (!name || k == null || pr == null || c == null || f == null) continue;
    out.push({
      id: `off:${p.code || name}`,
      name,
      brand: (Array.isArray(p.brands) ? p.brands[0] || "" : p.brands || "").split(",")[0].trim() || undefined,
      source: "off",
      ar: (p.countries_tags || []).includes("en:argentina"),
      k: Math.round(k), p: +pr.toFixed(1), c: +c.toFixed(1), f: +f.toFixed(1),
    });
  }
  // Primero los que se venden en Argentina
  return out.sort((a, b) => Number(!!b.ar) - Number(!!a.ar)).slice(0, 15);
}

type UsdaFood = { fdcId: number; description: string; brandOwner?: string; foodNutrients?: { nutrientId?: number; nutrientNumber?: string; value?: number }[] };

async function searchUsda(q: string): Promise<FoodHit[]> {
  const key = process.env.USDA_API_KEY || "DEMO_KEY";
  const url =
    "https://api.nal.usda.gov/fdc/v1/foods/search?" +
    new URLSearchParams({ api_key: key, query: toEnglish(q), pageSize: "12", dataType: "Foundation,SR Legacy" });
  const d = await getJson(url);
  const out: FoodHit[] = [];
  for (const f of (d?.foods || []) as UsdaFood[]) {
    const get = (...ids: number[]) => {
      for (const id of ids) {
        const x = f.foodNutrients?.find((v) => v.nutrientId === id || v.nutrientNumber === String(id));
        if (x?.value != null) return x.value;
      }
      return null;
    };
    // 1003 proteína, 1005 carbohidratos, 1004 grasas, 1008/2047/2048 energía (kcal)
    const pr = get(1003, 203), c = get(1005, 205), fa = get(1004, 204);
    if (pr == null || c == null || fa == null) continue;
    const k = get(1008, 208, 2047, 2048) ?? pr * 4 + c * 4 + fa * 9;
    out.push({ id: `usda:${f.fdcId}`, name: usdaToEs(f.description), en: f.description, source: "usda", k: Math.round(k), p: +pr.toFixed(1), c: +c.toFixed(1), f: +fa.toFixed(1) });
  }
  return out;
}

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ results: [] });
  const [off, usda] = await Promise.all([searchOff(q), searchUsda(q)]);
  return NextResponse.json({ results: [...off, ...usda], sources: { off: off.length, usda: usda.length } }, { headers: { "Cache-Control": "public, s-maxage=86400" } });
}

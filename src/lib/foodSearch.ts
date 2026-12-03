import { FOODS } from "./data";

/** Alimento con valores cada 100 g */
export type FoodHit = {
  id: string;
  name: string;
  /** Nombre original en inglés (USDA) */
  en?: string;
  brand?: string;
  source: "app" | "off" | "usda" | "mio";
  ar?: boolean;
  k: number;
  p: number;
  c: number;
  f: number;
};

export const SOURCE_LABEL: Record<FoodHit["source"], string> = {
  app: "Básico",
  off: "Open Food Facts",
  usda: "USDA",
  mio: "Reciente",
};

export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

/** Alimentos propios de la app que coinciden con la búsqueda */
export function localHits(q: string): FoodHit[] {
  const words = norm(q).split(/\s+/).filter(Boolean);
  return Object.entries(FOODS)
    .filter(([, f]) => words.every((w) => norm(f.n).includes(w)))
    .map(([k, f]) => ({ id: `app:${k}`, name: f.n, source: "app" as const, k: f.k, p: f.p, c: f.c, f: f.f }));
}

/** Macros para una cantidad en gramos */
export const forGrams = (h: Pick<FoodHit, "k" | "p" | "c" | "f">, g: number) => ({
  k: (h.k * g) / 100,
  p: (h.p * g) / 100,
  c: (h.c * g) / 100,
  f: (h.f * g) / 100,
});

// La base del USDA está en inglés: traducimos las palabras más comunes
const ES_EN: Record<string, string> = {
  "frutos secos": "mixed nuts", "mix de frutos secos": "mixed nuts", "pechuga de pollo": "chicken breast", "carne picada": "ground beef",
  "dulce de leche": "dulce de leche", "queso crema": "cream cheese", "pan integral": "whole wheat bread", "aceite de oliva": "olive oil",
  "pasta de mani": "peanut butter", "mantequilla de mani": "peanut butter", "batata": "sweet potato", "boniato": "sweet potato",
  pollo: "chicken", carne: "beef", vaca: "beef", cerdo: "pork", pescado: "fish", merluza: "hake", atun: "tuna", salmon: "salmon",
  huevo: "egg", huevos: "egg", clara: "egg white", claras: "egg white", leche: "milk", yogur: "yogurt", yogurt: "yogurt", queso: "cheese",
  arroz: "rice", fideos: "pasta", pasta: "pasta", pan: "bread", avena: "oats", papa: "potato", papas: "potato", lentejas: "lentils",
  garbanzos: "chickpeas", porotos: "beans", quinoa: "quinoa", harina: "flour", galletas: "crackers", granola: "granola",
  banana: "banana", manzana: "apple", naranja: "orange", pera: "pear", frutilla: "strawberry", frutillas: "strawberries", uva: "grape",
  uvas: "grapes", durazno: "peach", kiwi: "kiwi", mandarina: "tangerine", anana: "pineapple", palta: "avocado", tomate: "tomato",
  lechuga: "lettuce", zanahoria: "carrot", cebolla: "onion", brocoli: "broccoli", zapallo: "squash", zapallito: "zucchini",
  espinaca: "spinach", pepino: "cucumber", morron: "bell pepper", choclo: "corn", nueces: "walnuts", nuez: "walnuts",
  almendras: "almonds", almendra: "almonds", mani: "peanuts", castanas: "cashews", "castanas de caju": "cashews", pistachos: "pistachios",
  pasas: "raisins", chocolate: "chocolate", miel: "honey", azucar: "sugar", aceite: "oil", manteca: "butter", crudo: "raw",
  cocido: "cooked", hervido: "boiled", integral: "whole wheat", descremado: "nonfat", descremada: "nonfat", entero: "whole", entera: "whole",
};

export function toEnglish(q: string) {
  const s = norm(q);
  if (ES_EN[s]) return ES_EN[s];
  return s
    .split(/\s+/)
    .filter((w) => !["de", "del", "con", "la", "el", "los", "las", "y"].includes(w))
    .map((w) => ES_EN[w] || w)
    .join(" ");
}

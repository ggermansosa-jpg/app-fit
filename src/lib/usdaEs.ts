// Traducción al español de las descripciones del USDA ("Nuts, mixed nuts, dry roasted, with peanuts").
// Son textos con un vocabulario acotado, así que alcanza con un diccionario de frases y palabras.
// Lo que no está en el diccionario queda en inglés.

const PHRASES: Record<string, string> = {
  // frases de varias palabras (se buscan primero las más largas)
  "mixed nuts": "mix de frutos secos",
  "dry roasted": "tostado sin aceite",
  "oil roasted": "tostado con aceite",
  "with salt added": "con sal",
  "without salt added": "sin sal",
  "with added salt": "con sal",
  "without added salt": "sin sal",
  "lightly salted": "con poca sal",
  "no salt added": "sin sal",
  "salt added": "con sal",
  "meat only": "solo carne",
  "meat and skin": "carne con piel",
  "skin only": "solo piel",
  "broilers or fryers": "parrillero",
  "lean only": "solo magro",
  "lean and fat": "magro y grasa",
  "separable lean only": "solo parte magra",
  "separable lean and fat": "magro y grasa",
  "trimmed to 0\" fat": "sin grasa visible",
  "trimmed to 1/8\" fat": "con poca grasa",
  "all grades": "todas las categorías",
  "choice": "selección",
  "ground beef": "carne picada",
  "chicken breast": "pechuga de pollo",
  "sweet potato": "batata",
  "sweet potatoes": "batatas",
  "peanut butter": "pasta de maní",
  "olive oil": "aceite de oliva",
  "sunflower seed": "semilla de girasol",
  "sunflower seeds": "semillas de girasol",
  "pumpkin seeds": "semillas de zapallo",
  "chia seeds": "semillas de chía",
  "flaxseed": "semillas de lino",
  "brazil nuts": "nueces de Brasil",
  "macadamia nuts": "nueces de macadamia",
  "pine nuts": "piñones",
  "cashew nuts": "castañas de cajú",
  "whole wheat": "integral",
  "whole grain": "integral",
  "whole-wheat": "integral",
  "egg white": "clara de huevo",
  "egg whites": "claras de huevo",
  "egg yolk": "yema de huevo",
  "cottage cheese": "queso cottage",
  "cream cheese": "queso crema",
  "cheddar cheese": "queso cheddar",
  "mozzarella cheese": "queso mozzarella",
  "parmesan cheese": "queso parmesano",
  "greek yogurt": "yogur griego",
  "plain yogurt": "yogur natural",
  "nonfat dry milk": "leche en polvo descremada",
  "dry milk": "leche en polvo",
  "skim milk": "leche descremada",
  "whole milk": "leche entera",
  "fluid milk": "leche",
  "reduced fat": "reducido en grasa",
  "low fat": "bajo en grasa",
  "lowfat": "bajo en grasa",
  "fat free": "sin grasa",
  "fat-free": "sin grasa",
  "nonfat": "descremado",
  "brown rice": "arroz integral",
  "white rice": "arroz blanco",
  "long-grain": "grano largo",
  "short-grain": "grano corto",
  "medium-grain": "grano medio",
  "rolled oats": "avena arrollada",
  "bell pepper": "morrón",
  "bell peppers": "morrones",
  "green beans": "chauchas",
  "black beans": "porotos negros",
  "kidney beans": "porotos colorados",
  "white beans": "porotos blancos",
  "pinto beans": "porotos pinto",
  "lima beans": "habas",
  "green peas": "arvejas",
  "sweet corn": "choclo",
  "romaine lettuce": "lechuga romana",
  "iceberg lettuce": "lechuga mantecosa",
  "orange juice": "jugo de naranja",
  "apple juice": "jugo de manzana",
  "dark chocolate": "chocolate amargo",
  "milk chocolate": "chocolate con leche",
  "cocoa powder": "cacao en polvo",
  "protein powder": "proteína en polvo",
  "whey protein": "proteína de suero (whey)",
  "ready-to-eat": "listo para comer",
  "not fortified": "sin fortificar",
  "ready-to-serve": "listo para servir",
  "frozen concentrate": "concentrado congelado",
  "canned in water": "enlatado al natural",
  "canned in oil": "enlatado en aceite",
  "drained solids": "escurrido",
  "boiled with salt": "hervido con sal",
  "boiled without salt": "hervido sin sal",
  "cooked with salt": "cocido con sal",
  "cooked without salt": "cocido sin sal",
  "with skin": "con cáscara",
  "without skin": "sin cáscara",
  "flesh and skin": "pulpa y cáscara",
  "flesh only": "solo pulpa",
  "with peel": "con cáscara",
  "without peel": "sin cáscara",
  "in shell": "con cáscara",
  "all commercial varieties": "variedades comerciales",
  "all varieties": "todas las variedades",
  "atlantic": "del Atlántico",
  "light tuna": "atún claro",
  "white tuna": "atún blanco",
  "pork loin": "lomo de cerdo",
  "tenderloin": "lomo",
  "top round": "nalga",
  "bottom round": "cuadrada",
  "eye of round": "peceto",
  "short loin": "bife angosto",
  "rib eye": "ojo de bife",
  "flank": "vacío",
  "brisket": "pecho",
  "drumstick": "pata",
  "thigh": "muslo",
  "wing": "ala",
  "breast": "pechuga",
};

const WORDS: Record<string, string> = {
  nuts: "frutos secos", nut: "fruto seco", seeds: "semillas", seed: "semilla", almonds: "almendras", almond: "almendra",
  walnuts: "nueces", walnut: "nuez", peanuts: "maní", peanut: "maní", cashews: "castañas de cajú", cashew: "castaña de cajú",
  pistachio: "pistacho", pistachios: "pistachos", hazelnuts: "avellanas", pecans: "nueces pecán", raisins: "pasas de uva",
  dates: "dátiles", prunes: "ciruelas pasas", dried: "deshidratado", roasted: "tostado", toasted: "tostado", salted: "salado",
  unsalted: "sin sal", raw: "crudo", cooked: "cocido", boiled: "hervido", baked: "horneado", fried: "frito", grilled: "a la parrilla",
  broiled: "grillado", steamed: "al vapor", braised: "estofado", stewed: "guisado",
  canned: "enlatado", frozen: "congelado", fresh: "fresco", dry: "seco", drained: "escurrido", unprepared: "sin preparar",
  prepared: "preparado", enriched: "enriquecido", unenriched: "sin enriquecer", plain: "natural", sweetened: "endulzado",
  unsweetened: "sin azúcar", whole: "entero", ground: "molido", sliced: "en fetas", chopped: "picado", mashed: "puré",
  with: "con", without: "sin", and: "y", or: "o", in: "en", only: "solo", added: "agregado", salt: "sal", sugar: "azúcar",
  water: "agua", oil: "aceite", butter: "manteca", fat: "grasa", lean: "magro", skin: "piel", meat: "carne", bone: "hueso",
  boneless: "sin hueso", skinless: "sin piel", regular: "común", commercial: "comercial", homemade: "casero", light: "light",
  chicken: "pollo", beef: "carne vacuna", pork: "cerdo", lamb: "cordero", turkey: "pavo", fish: "pescado", tuna: "atún",
  salmon: "salmón", hake: "merluza", cod: "bacalao", shrimp: "camarones", sardines: "sardinas", egg: "huevo", eggs: "huevos",
  milk: "leche", cheese: "queso", yogurt: "yogur", cream: "crema", rice: "arroz", pasta: "pasta", spaghetti: "fideos spaghetti",
  noodles: "fideos", bread: "pan", oats: "avena", oat: "avena", oatmeal: "avena", cereals: "cereales", cereal: "cereal",
  flour: "harina", wheat: "trigo", corn: "maíz", quinoa: "quinoa", lentils: "lentejas", chickpeas: "garbanzos", beans: "porotos",
  soybeans: "soja", tofu: "tofu", potatoes: "papas", potato: "papa", tomatoes: "tomates", tomato: "tomate", lettuce: "lechuga",
  carrots: "zanahorias", carrot: "zanahoria", onions: "cebollas", onion: "cebolla", broccoli: "brócoli", spinach: "espinaca",
  squash: "zapallo", zucchini: "zapallito", pumpkin: "calabaza", cucumber: "pepino", peppers: "pimientos", mushrooms: "hongos",
  cabbage: "repollo", cauliflower: "coliflor", celery: "apio", beets: "remolachas", eggplant: "berenjena", garlic: "ajo",
  avocados: "paltas", avocado: "palta", bananas: "bananas", banana: "banana", apples: "manzanas", apple: "manzana",
  oranges: "naranjas", orange: "naranja", pears: "peras", pear: "pera", grapes: "uvas", strawberries: "frutillas",
  blueberries: "arándanos", raspberries: "frambuesas", peaches: "duraznos", peach: "durazno", pineapple: "ananá",
  mangos: "mangos", mango: "mango", kiwifruit: "kiwi", watermelon: "sandía", melons: "melones", cantaloupe: "melón",
  tangerines: "mandarinas", lemons: "limones", lemon: "limón", juice: "jugo", honey: "miel", chocolate: "chocolate",
  candies: "golosinas", snacks: "snacks", crackers: "galletas", cookies: "galletitas", granola: "granola", bars: "barras",
  bar: "barra", sauce: "salsa", soup: "sopa", beverages: "bebidas", spices: "especias", fruit: "fruta", vegetables: "verduras",
  mixed: "mixto", variety: "variedad", varieties: "variedades", grade: "categoría", large: "grande", medium: "mediano",
  small: "chico", white: "blanco", yellow: "amarillo", red: "rojo", green: "verde", black: "negro", brown: "integral",
  sweet: "dulce", hot: "picante", fluid: "líquido", powder: "en polvo", instant: "instantáneo", ready: "listo",
  broilers: "parrilleros", fryers: "pollos", steak: "bife", loin: "lomo", ribs: "costillas", sirloin: "cuadril",
  "whole-grain": "integral", "fat-free": "sin grasa", greek: "griego", quick: "rápida", fortified: "fortificado",
  smooth: "cremosa", crunchy: "crocante", chunky: "con trozos", style: "", not: "no", type: "tipo", flavored: "saborizado",
  vanilla: "vainilla", strawberry: "frutilla", reduced: "reducido", calorie: "calorías", sodium: "sodio", low: "bajo",
  high: "alto", protein: "proteína", nonfried: "no frito", chips: "papas fritas de paquete", fries: "papas fritas",
};

const PH_KEYS = Object.keys(PHRASES).sort((a, b) => b.split(" ").length - a.split(" ").length || b.length - a.length);

function translateSegment(seg: string) {
  let s = seg.toLowerCase().trim();
  if (Object.hasOwn(PHRASES, s)) return PHRASES[s];
  // Reemplaza frases largas primero, marcándolas para no volver a traducirlas
  const done: string[] = [];
  for (const k of PH_KEYS) {
    if (k.split(" ").length < 2 && !k.includes("-")) continue;
    const re = new RegExp(`(^|\\s)${k.replace(/[.*+?^${}()|[\]\\"/]/g, "\\$&")}(?=\\s|$)`, "g");
    s = s.replace(re, (_m, pre) => { done.push(PHRASES[k]); return `${pre}\u0000${done.length - 1}\u0000`; });
  }
  return s
    .split(/\s+/)
    .map((w) => {
      const m = w.match(/^\u0000(\d+)\u0000$/);
      if (m) return done[Number(m[1])];
      return Object.hasOwn(PHRASES, w) ? PHRASES[w] : Object.hasOwn(WORDS, w) ? WORDS[w] : w;
    })
    .join(" ");
}

export function usdaToEs(desc: string) {
  const segs = desc.split(/,\s*/).map(translateSegment).map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  // "Frutos secos, mix de frutos secos" → "Mix de frutos secos"
  if (segs.length > 1 && segs[1].toLowerCase().includes(segs[0].toLowerCase())) segs.shift();
  const out = segs.join(", ");
  return out.charAt(0).toUpperCase() + out.slice(1);
}

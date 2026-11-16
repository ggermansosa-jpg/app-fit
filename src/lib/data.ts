// Datos base: alimentos (por 100 g en crudo), plantillas de comidas, eventos y ejercicios.
export type Food = { n: string; k: number; p: number; c: number; f: number; u?: [number, string] };
/** [alimento, min, max] = cantidad variable ; [alimento, gramos] = cantidad fija */
export type MealItem = [string, number] | [string, number, number];
export type MealTpl = { n: string; it: MealItem[] };
export type SlotKey = "desayuno" | "almuerzo" | "merienda" | "cena";
export type EventPreset = { k: string; n: string; e: string; kcal: number; p: number; c: number; f: number };
/** [nombre, equipo requerido, consejo] */
export type Exercise = [string, string[], string];
export type Pattern = { m: string[]; cmp: number; ex: Exercise[] };
export type Session = { n: string; p: string[] };

// k=kcal p=proteína c=carbohidratos f=grasas ; u=[gramos por unidad, nombre unidad]
export const FOODS: Record<string, Food> = {
  avena:{n:"Avena arrollada",k:379,p:13.5,c:58.7,f:7},
  huevo:{n:"Huevo entero",k:143,p:12.6,c:0.7,f:9.5,u:[50,"huevo"]},
  claras:{n:"Claras de huevo",k:52,p:10.9,c:0.7,f:0.2,u:[33,"clara"]},
  pan:{n:"Pan integral",k:250,p:10,c:43,f:3.5,u:[25,"rebanada"]},
  untable:{n:"Queso untable descremado",k:100,p:11,c:4,f:4},
  yogur:{n:"Yogur natural descremado",k:45,p:4.5,c:6,f:0.1},
  leche:{n:"Leche descremada",k:35,p:3.4,c:5,f:0.1},
  banana:{n:"Banana",k:89,p:1.1,c:23,f:0.3},
  manzana:{n:"Manzana",k:52,p:0.3,c:14,f:0.2},
  frutos_rojos:{n:"Frutillas / frutos rojos",k:35,p:0.7,c:7.7,f:0.3},
  pollo:{n:"Pechuga de pollo",k:120,p:22.5,c:0,f:2.6},
  carne:{n:"Carne magra (nalga, peceto, lomo)",k:135,p:21,c:0,f:5.5},
  merluza:{n:"Merluza",k:75,p:16.5,c:0,f:1},
  atun:{n:"Atún al natural (escurrido)",k:116,p:26,c:0,f:1},
  cerdo:{n:"Lomo de cerdo",k:143,p:21,c:0,f:6},
  salmon:{n:"Salmón",k:208,p:20,c:0,f:13},
  arroz:{n:"Arroz (seco)",k:360,p:6.7,c:79,f:0.6},
  fideos:{n:"Fideos (secos)",k:371,p:13,c:75,f:1.5},
  papa:{n:"Papa",k:77,p:2,c:17,f:0.1},
  batata:{n:"Batata",k:86,p:1.6,c:20,f:0.1},
  lentejas:{n:"Lentejas (secas)",k:352,p:24.6,c:60,f:1.1},
  quinoa:{n:"Quinoa (seca)",k:368,p:14,c:64,f:6},
  verduras:{n:"Verduras (zapallito, brócoli, zanahoria…)",k:30,p:1.5,c:5,f:0.2},
  ensalada:{n:"Ensalada (hojas, tomate, pepino)",k:20,p:1,c:3.5,f:0.2},
  aceite:{n:"Aceite de oliva",k:884,p:0,c:0,f:100,u:[5,"cdita"]},
  palta:{n:"Palta",k:160,p:2,c:8.5,f:14.7},
  nueces:{n:"Nueces / almendras",k:654,p:15,c:14,f:65},
  mani:{n:"Pasta de maní",k:588,p:25,c:20,f:50,u:[15,"cda"]},
  queso:{n:"Queso light (port salut / fresco)",k:220,p:22,c:2,f:14},
  wrap:{n:"Tortilla / rapidita integral",k:300,p:9,c:50,f:7,u:[40,"tortilla"]},
  whey:{n:"Proteína en polvo (whey)",k:380,p:78,c:8,f:5,u:[30,"scoop"]},
  galletas:{n:"Galletas de arroz",k:387,p:8,c:81,f:3,u:[9,"galleta"]},
};
// Plantillas: [alimento, min, max] = variable ; [alimento, g] = fijo
export const MEALS: Record<SlotKey, MealTpl[]> = {
  desayuno:[
    {n:"Avena con yogur, banana y nueces", it:[["yogur",150,350],["avena",20,80],["banana",100],["nueces",0,25]]},
    {n:"Tostadas con huevos revueltos y palta", it:[["pan",25,100],["huevo",50,150],["claras",0,200],["palta",0,60]]},
    {n:"Panqueque de avena y claras", it:[["avena",20,80],["claras",60,250],["huevo",50],["banana",60],["mani",0,20]]},
    {n:"Tostadas con queso untable, huevo y fruta", it:[["pan",25,100],["untable",30,120],["huevo",50,100],["claras",0,150],["manzana",120]]},
  ],
  almuerzo:[
    {n:"Pollo con arroz y verduras", it:[["pollo",80,260],["arroz",20,130],["verduras",200],["aceite",0,20]]},
    {n:"Carne magra con batata y ensalada", it:[["carne",80,250],["batata",80,400],["ensalada",150],["aceite",0,20]]},
    {n:"Fideos con atún y verduras salteadas", it:[["fideos",30,130],["atun",60,200],["verduras",150],["aceite",0,20]]},
    {n:"Lentejas guisadas con carne y verduras", it:[["lentejas",30,100],["carne",60,200],["verduras",150],["aceite",0,15]]},
    {n:"Cerdo con quinoa y vegetales", it:[["cerdo",80,250],["quinoa",20,110],["verduras",200],["aceite",0,15]]},
  ],
  merienda:[
    {n:"Yogur con avena y frutos rojos", it:[["yogur",100,350],["avena",0,60],["frutos_rojos",100],["nueces",0,20]]},
    {n:"Tostadas con queso untable y fruta", it:[["pan",25,75],["untable",30,120],["manzana",120],["claras",0,0]]},
    {n:"Licuado de proteína con banana y maní", it:[["whey",15,45],["leche",150,350],["banana",50,120],["mani",0,20]]},
    {n:"Galletas de arroz con queso y fruta", it:[["galletas",9,45],["queso",20,80],["manzana",120]]},
  ],
  cena:[
    {n:"Merluza con papa y verduras", it:[["merluza",100,300],["papa",80,400],["verduras",200],["aceite",0,20]]},
    {n:"Omelette con verduras y pan", it:[["huevo",50,150],["claras",0,250],["verduras",200],["pan",0,75],["aceite",0,10]]},
    {n:"Wrap de pollo con ensalada y palta", it:[["wrap",40,80],["pollo",80,220],["ensalada",120],["palta",0,60]]},
    {n:"Salmón con arroz y ensalada", it:[["salmon",80,200],["arroz",15,100],["ensalada",150],["aceite",0,10]]},
    {n:"Pollo con batata y verduras", it:[["pollo",80,260],["batata",60,350],["verduras",200],["aceite",0,15]]},
  ],
};
export const SLOTS: [SlotKey, string][] = [["desayuno","Desayuno"],["almuerzo","Almuerzo"],["merienda","Merienda"],["cena","Cena"]];
export const SPLIT: Record<SlotKey, number> = {desayuno:.25, almuerzo:.35, merienda:.15, cena:.25};
export const EVENTS: EventPreset[] = [
  {k:"pizza", n:"Pizza (3 porciones)", e:"🍕", kcal:850, p:36, c:96, f:35},
  {k:"burger", n:"Hamburguesa con papas", e:"🍔", kcal:1100, p:45, c:95, f:58},
  {k:"asado", n:"Asado", e:"🥩", kcal:1100, p:70, c:40, f:72},
  {k:"empanadas", n:"Empanadas (3)", e:"🥟", kcal:870, p:30, c:80, f:45},
  {k:"sushi", n:"Sushi (15 piezas)", e:"🍣", kcal:700, p:28, c:105, f:18},
  {k:"pasta", n:"Pasta con salsa", e:"🍝", kcal:800, p:26, c:120, f:22},
  {k:"tragos", n:"Tragos / cerveza (3)", e:"🍺", kcal:450, p:3, c:40, f:0},
  {k:"postre", n:"Postre / helado", e:"🍨", kcal:400, p:6, c:50, f:20},
];

export const EQUIP: [string, string][] = [["mancuernas","Mancuernas"],["barra","Barra y discos"],["banco","Banco"],["bandas","Bandas elásticas"],["dominadas","Barra de dominadas"],["kettlebell","Kettlebell / pesa rusa"],["cajon","Cajón / escalón firme"],["tobilleras","Tobilleras con peso"],["corebag","Corebag / bolsa de arena"]];
export const MUSCLES: [string, string][] = [["espalda","Espalda"],["pecho","Pecho"],["hombros","Hombros"],["brazos","Brazos"],["gluteos","Glúteos"],["piernas","Piernas"],["abdomen","Abdomen"]];
// Cada patrón: músculos, si es compuesto, y ejercicios en orden de preferencia [nombre, requisitos, consejo]
export const PAT: Record<string, Pattern> = {
  squat:{m:["piernas","gluteos"],cmp:1,ex:[["Sentadilla con barra",["barra"],"Pecho arriba, bajá hasta romper el paralelo."],["Sentadilla con corebag al hombro",["corebag"],"Corebag sobre un hombro, alterná el lado en cada serie."],["Sentadilla goblet con mancuerna",["mancuernas"],"Mancuerna pegada al pecho, codos adentro."],["Sentadilla goblet con kettlebell",["kettlebell"],"Talones apoyados, bajá controlado."],["Sentadilla con banda",["bandas"],"Banda bajo los pies y sobre los hombros."],["Sentadilla con pausa abajo",[],"3 segundos abajo para sumar intensidad."]]},
  hinge:{m:["gluteos","piernas"],cmp:1,ex:[["Peso muerto rumano con barra",["barra"],"Cadera atrás, espalda neutra, barra pegada a las piernas."],["Peso muerto rumano con corebag",["corebag"],"Corebag agarrada de las manijas, cadera bien atrás."],["Peso muerto rumano con mancuernas",["mancuernas"],"Bajá hasta sentir el isquio, sin redondear."],["Peso muerto con kettlebell",["kettlebell"],"Empujá el piso, apretá glúteos arriba."],["Buenos días con banda",["bandas"],"Banda en la nuca, bisagra de cadera."],["Peso muerto a una pierna",[],"Lento, buscando equilibrio."]]},
  lunge:{m:["gluteos","piernas"],cmp:1,ex:[["Sentadilla búlgara con mancuernas",["mancuernas"],"Torso un poco inclinado para más glúteo."],["Zancada atrás con corebag",["corebag"],"Corebag en los hombros, paso largo para más glúteo."],["Sentadilla búlgara con kettlebell",["kettlebell"],"Pie de atrás sobre silla o banco."],["Sentadilla búlgara",[],"Pie de atrás sobre una silla. Lento al bajar."]]},
  glute:{m:["gluteos"],cmp:1,ex:[["Hip thrust con barra",["barra","banco"],"Espalda en el banco, mentón al pecho, pausa arriba."],["Hip thrust con corebag",["corebag"],"Espalda en sillón o banco, corebag sobre la cadera, pausa arriba."],["Hip thrust con mancuerna",["mancuernas"],"Espalda en sillón o banco, mancuerna en la cadera."],["Hip thrust con banda",["bandas"],"Banda sobre la cadera sujeta con las manos."],["Puente de glúteo a una pierna",[],"Pausa de 2 segundos arriba."]]},
  gluteAcc:{m:["gluteos"],cmp:0,ex:[["Abducción en máquina",["gym"],"Inclinate un poco hacia adelante."],["Patada de glúteo con tobillera",["tobilleras"],"En cuadrupedia, sin arquear la espalda."],["Caminata lateral con banda",["bandas"],"Banda en las rodillas, semi-sentadilla."],["Patada de glúteo en cuadrupedia",[],"Controlá la bajada."]]},
  hamcurl:{m:["piernas"],cmp:0,ex:[["Curl femoral en máquina",["gym"],"Bajada lenta de 3 segundos."],["Curl femoral con mancuerna",["mancuernas","banco"],"Boca abajo en el banco."],["Curl femoral con toalla en el piso",[],"Talones sobre una toalla, deslizá."]]},
  quadAcc:{m:["piernas"],cmp:0,ex:[["Extensión de cuádriceps",["gym"],"Pausa arriba."],["Step-up al cajón",["cajon"],"Empujá con la pierna de arriba."],["Sentadilla española con banda",["bandas"],"Banda atrás de las rodillas."],["Sentadilla sissy asistida",[],"Agarrate de algo firme."]]},
  calf:{m:["piernas"],cmp:0,ex:[["Gemelos en máquina",["gym"],"Rango completo."],["Elevación de talones con corebag",["corebag"],"Corebag en los hombros, en un escalón."],["Elevación de talones con mancuerna",["mancuernas"],"En un escalón, a una pierna."],["Elevación de talones en escalón",[],"Pausa abajo y arriba."]]},
  hpush:{m:["pecho"],cmp:1,ex:[["Press de banca con barra",["barra","banco"],"Escápulas juntas, pies firmes."],["Press con mancuernas en banco",["mancuernas","banco"],"Bajá hasta la línea del pecho."],["Press con mancuernas en el piso",["mancuernas"],"Codos a 45°."],["Flexiones con banda",["bandas"],"Banda por la espalda."],["Flexiones",[],"Si cuesta, apoyá rodillas o manos en altura."]]},
  chestAcc:{m:["pecho"],cmp:0,ex:[["Cruce de poleas",["gym"],"Apretá el pecho al cerrar."],["Aperturas con mancuernas",["mancuernas"],"Codos levemente flexionados."],["Aperturas con banda",["bandas"],"Banda anclada atrás."],["Flexiones declinadas",[],"Pies elevados en silla."]]},
  hpull:{m:["espalda"],cmp:1,ex:[["Remo en polea baja",["gym"],"Llevá codos atrás, pecho alto."],["Remo con barra",["barra"],"Torso a 45°, barra al ombligo."],["Remo con mancuerna a una mano",["mancuernas"],"Mano y rodilla apoyadas."],["Remo con corebag",["corebag"],"Torso inclinado, tirá la corebag hacia el ombligo."],["Remo con kettlebell",["kettlebell"],"Codo pegado al cuerpo."],["Remo con banda",["bandas"],"Banda anclada en una puerta."],["Remo invertido bajo mesa",[],"Mesa firme, cuerpo recto."]]},
  vpull:{m:["espalda"],cmp:1,ex:[["Jalón al pecho",["gym"],"Llevá la barra al pecho, sin balancearte."],["Dominadas",["dominadas"],"Si no salen, con banda de asistencia o solo bajada lenta."],["Jalón con banda",["bandas"],"Banda anclada arriba, codos hacia los bolsillos."],["Pullover con mancuerna",["mancuernas"],"Brazos casi rectos."],["Remo alto con corebag",["corebag"],"Codos altos, hasta el pecho."],["Superman en Y",[],"Boca abajo, brazos en Y, pausa arriba."]]},
  backAcc:{m:["espalda"],cmp:0,ex:[["Face pull en polea",["gym"],"Tirá hacia la frente, codos altos."],["Face pull con banda",["bandas"],"Separá la banda al final."],["Pájaros con mancuernas",["mancuernas"],"Torso inclinado, brazos abiertos."],["Y-T-W en el piso",[],"Boca abajo, 5 de cada letra."]]},
  vpush:{m:["hombros"],cmp:1,ex:[["Press militar con mancuernas",["mancuernas"],"Sentado o de pie, abdomen firme."],["Press militar con barra",["barra"],"Glúteos apretados."],["Press de hombros con kettlebell",["kettlebell"],"Una mano a la vez."],["Press de hombros con banda",["bandas"],"Banda bajo los pies."],["Flexiones pike",[],"Cadera alta, cabeza hacia el piso."]]},
  lateral:{m:["hombros"],cmp:0,ex:[["Elevaciones laterales en polea",["gym"],"Subí hasta la altura del hombro."],["Elevaciones laterales con mancuernas",["mancuernas"],"Sin impulso, codo apenas flexionado."],["Elevaciones laterales con banda",["bandas"],"Banda bajo el pie."],["Elevaciones laterales con botellas",[],"Botellas de agua de 1,5 L."]]},
  biceps:{m:["brazos"],cmp:0,ex:[["Curl con barra",["barra"],"Codos quietos."],["Curl con mancuernas",["mancuernas"],"Girá la muñeca al subir."],["Curl con banda",["bandas"],"Bajada lenta."],["Curl con mochila",[],"Mochila con libros o botellas."]]},
  triceps:{m:["brazos"],cmp:0,ex:[["Extensión de tríceps en polea",["gym"],"Codos pegados."],["Extensión sobre la cabeza con mancuerna",["mancuernas"],"Bajá detrás de la nuca."],["Extensión de tríceps con banda",["bandas"],"Banda anclada arriba."],["Fondos en silla",[],"Silla firme, codos hacia atrás."]]},
  core:{m:["abdomen"],cmp:0,ex:[["Plancha",[],"Glúteos apretados. Series de 30-45 s."],["Dead bug",[],"Zona lumbar pegada al piso."],["Crunch con banda",["bandas"],"Banda anclada arriba."],["Russian twist con corebag",["corebag"],"Pies apoyados al principio, girá controlado."]]},
};
export const SESS: Record<string, Session> = {
  FA:{n:"Cuerpo completo A",p:["squat","hpush","hpull","glute","lateral","core"]},
  FB:{n:"Cuerpo completo B",p:["hinge","vpush","vpull","lunge","biceps","triceps"]},
  FC:{n:"Cuerpo completo C",p:["lunge","hpush","vpull","hamcurl","lateral","core"]},
  UA:{n:"Torso A",p:["hpush","hpull","vpush","vpull","biceps","triceps"]},
  LA:{n:"Pierna A (cuádriceps)",p:["squat","hinge","lunge","quadAcc","calf","core"]},
  UB:{n:"Torso B",p:["vpull","hpush","hpull","lateral","backAcc","chestAcc"]},
  LB:{n:"Pierna B (glúteos)",p:["glute","lunge","hinge","gluteAcc","hamcurl","core"]},
  PU:{n:"Empuje (pecho, hombros, tríceps)",p:["hpush","vpush","chestAcc","lateral","triceps"]},
  PL:{n:"Tirón (espalda, bíceps)",p:["vpull","hpull","backAcc","biceps","core"]},
  LG:{n:"Piernas y glúteos",p:["glute","squat","hinge","gluteAcc","quadAcc","calf"]},
};
export const SPLITS: Record<number, string[]> = {1:["FA"],2:["FA","FB"],3:["FA","FB","FC"],4:["UA","LA","UB","LB"],5:["UA","LA","PU","PL","LG"],6:["PU","PL","LG","PU","PL","LG"]};
export const FOCUS_ADD: Record<string, string | string[]> = {espalda:"backAcc",pecho:"chestAcc",hombros:"lateral",brazos:["biceps","triceps"],gluteos:"gluteAcc",piernas:"quadAcc",abdomen:"core"};
export const WEEK = [1,2,3,4,5,6,0];


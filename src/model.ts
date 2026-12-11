/** Fórmulas, preços e textos portados do protótipo Brasa & Mergulho. */

export const C = {
  teal: "#0B6E78",
  deep: "#074A52",
  aqua: "#2BC4D4",
  ember: "#C2410C",
  flame: "#FF8A3D",
  sand: "#FFE9C7",
} as const;

export const MARCA = "Brasa & Mergulho";
export const STORAGE_KEY = "brasa-mergulho-v1";
export const HINT_KEY = "brasa-mergulho-dica-instalacao";
export const LV = ["Mínimo", "Médio", "Máximo"] as const;

export type P3 = [number, number, number];

export interface Item {
  id: string;
  nome: string;
  cat: string;
  un: string;
  p: P3;
  on: boolean;
  ov: number | null;
  custom?: boolean;
  qty?: number;
  est?: boolean;
}

export interface Ev {
  cliente: string;
  data: string;
  H: number;
  M: number;
  A: number;
  K: number;
  D: number;
  horas: number;
  aluguel: number;
  margem: number;
  base: number;
  split: boolean;
  cond: string;
  detalhe: boolean;
}

export type Rates = Record<string, number>;

export interface Saved {
  id: string;
  nome: string;
  quando: number;
  preco: number;
  ev: Ev;
  r: Rates;
  items: Item[];
}

export const COND =
  "Sinal de 50% para reservar a data e o restante no dia do evento. Orçamento válido por 7 dias. Quantidades de comida e bebida conforme a lista acima.";

export const EV0: Ev = {
  cliente: "",
  data: "",
  H: 15,
  M: 15,
  A: 30,
  K: 8,
  D: 24,
  horas: 6,
  aluguel: 1800,
  margem: 30,
  base: 1,
  split: false,
  cond: COND,
  detalhe: true,
};

export interface RateDef {
  k: string;
  label: string;
  un: string;
  def: number;
  g: string;
  step: number;
}

export const RATE_DEFS: RateDef[] = [
  { k: "carneA", label: "Carne crua por adulto", un: "g", def: 400, g: "Carnes", step: 50 },
  { k: "carneH", label: "Carne por homem (se separar)", un: "g", def: 450, g: "Carnes", step: 50 },
  { k: "carneM", label: "Carne por mulher (se separar)", un: "g", def: 350, g: "Carnes", step: 50 },
  { k: "carneK", label: "Carne por criança", un: "g", def: 200, g: "Carnes", step: 50 },
  { k: "horasBase", label: "Horas que a carne base cobre", un: "h", def: 5, g: "Carnes", step: 1 },
  { k: "extraA", label: "Carne extra por adulto, por hora acima", un: "g", def: 30, g: "Carnes", step: 10 },
  { k: "extraK", label: "Carne extra por criança, por hora acima", un: "g", def: 15, g: "Carnes", step: 5 },
  { k: "seg", label: "Folga de segurança (carne e bebida)", un: "%", def: 10, g: "Carnes", step: 5 },
  { k: "mixPic", label: "Mix: picanha", un: "%", def: 25, g: "Mix de carnes", step: 5 },
  { k: "mixMam", label: "Mix: maminha / fraldinha", un: "%", def: 15, g: "Mix de carnes", step: 5 },
  { k: "mixCos", label: "Mix: costela", un: "%", def: 10, g: "Mix de carnes", step: 5 },
  { k: "mixLin", label: "Mix: linguiça", un: "%", def: 25, g: "Mix de carnes", step: 5 },
  { k: "mixFra", label: "Mix: frango", un: "%", def: 25, g: "Mix de carnes", step: 5 },
  { k: "kidF", label: "Criança conta como (acompanhamentos)", un: "adulto", def: 0.5, g: "Acompanhamentos", step: 0.1 },
  { k: "queijo", label: "Queijo coalho", un: "g/pessoa", def: 60, g: "Acompanhamentos", step: 10 },
  { k: "pao", label: "Pão de alho", un: "un/pessoa", def: 1, g: "Acompanhamentos", step: 1 },
  { k: "paoPack", label: "Unidades por pacote de pão de alho", un: "un", def: 5, g: "Acompanhamentos", step: 1 },
  { k: "farofa", label: "Farofa (farinha)", un: "g/pessoa", def: 60, g: "Acompanhamentos", step: 10 },
  { k: "arroz", label: "Arroz (cru)", un: "g/pessoa", def: 70, g: "Acompanhamentos", step: 10 },
  { k: "vina", label: "Vinagrete (tomate, cebola, pimentão)", un: "g/pessoa", def: 100, g: "Acompanhamentos", step: 10 },
  { k: "carvao", label: "Carvão por kg de carne", un: "kg", def: 1, g: "Fogo", step: 0.25 },
  { k: "sal", label: "Sal grosso por kg de carne", un: "g", def: 10, g: "Fogo", step: 5 },
  { k: "cerv", label: "Cerveja por quem bebe, por hora", un: "L", def: 0.4, g: "Bebidas", step: 0.05 },
  { k: "refA", label: "Refrigerante por adulto, por hora", un: "L", def: 0.1, g: "Bebidas", step: 0.05 },
  { k: "refK", label: "Refrigerante por criança, por hora", un: "L", def: 0.05, g: "Bebidas", step: 0.05 },
  { k: "suco", label: "Suco por criança, por hora", un: "L", def: 0.12, g: "Bebidas", step: 0.02 },
  { k: "agua", label: "Água por pessoa, por hora", un: "L", def: 0.12, g: "Bebidas", step: 0.02 },
  { k: "gelo", label: "Gelo por pessoa", un: "kg", def: 1, g: "Bebidas", step: 0.25 },
  { k: "copos", label: "Copos por pessoa", un: "un", def: 5, g: "Descartáveis", step: 1 },
  { k: "pratos", label: "Pratos por pessoa", un: "un", def: 2, g: "Descartáveis", step: 1 },
  { k: "talher", label: "Talheres por pessoa", un: "un", def: 2, g: "Descartáveis", step: 1 },
  { k: "guard", label: "Guardanapos por pessoa", un: "un", def: 4, g: "Descartáveis", step: 1 },
  { k: "lixo", label: "Pessoas por pacote de sacos de lixo", un: "pessoas", def: 20, g: "Descartáveis", step: 5 },
  { k: "garcom", label: "Pessoas por garçom (se contratar)", un: "pessoas", def: 30, g: "Serviços", step: 5 },
];

export const RATE_GROUPS = ["Carnes", "Mix de carnes", "Acompanhamentos", "Fogo", "Bebidas", "Descartáveis", "Serviços"];

export const R0: Rates = Object.fromEntries(RATE_DEFS.map((d) => [d.k, d.def]));

export const CATS = [
  "Carnes",
  "Acompanhamentos",
  "Fogo e tempero",
  "Bebidas",
  "Descartáveis e limpeza",
  "Serviços extras",
  "Personalizados",
];

function mk(id: string, nome: string, cat: string, un: string, p: P3, est?: boolean, on = true): Item {
  return { id, nome, cat, un, p, on, ov: null, est };
}

export const ITEMS0: Item[] = [
  mk("picanha", "Picanha", "Carnes", "kg", [69.99, 89.9, 109.9]),
  mk("mam", "Maminha / fraldinha", "Carnes", "kg", [44.9, 54.9, 69.9], true),
  mk("cost", "Costela bovina (janelão)", "Carnes", "kg", [29.9, 31.99, 39]),
  mk("ling", "Linguiça toscana", "Carnes", "kg", [14.8, 19.9, 29.9]),
  mk("fra", "Frango (sobrecoxa / coxinha da asa)", "Carnes", "kg", [13.79, 17.54, 20.59]),
  mk("queijo", "Queijo coalho no espeto", "Carnes", "kg", [55.9, 69.9, 79.9]),
  mk("pao", "Pão de alho (pacote 300 g)", "Acompanhamentos", "pacote", [10.27, 13.99, 15.49]),
  mk("farinha", "Farofa (farinha de mandioca + temperos)", "Acompanhamentos", "kg", [7.49, 10, 16], true),
  mk("arroz", "Arroz", "Acompanhamentos", "kg", [4.2, 5.5, 7]),
  mk("vina", "Vinagrete (tomate, cebola, pimentão)", "Acompanhamentos", "kg", [6, 9, 14], true),
  mk("carvao", "Carvão", "Fogo e tempero", "kg", [7.93, 8.58, 11.18]),
  mk("sal", "Sal grosso", "Fogo e tempero", "kg", [2.98, 4.5, 6.9]),
  mk("acend", "Acendedor / fósforos", "Fogo e tempero", "un", [6, 10, 18], true),
  mk("temp", "Temperos (alho, azeite, limão, pimenta)", "Fogo e tempero", "kit", [15, 25, 45], true),
  mk("cerv", "Cerveja lata 350 ml", "Bebidas", "lata", [2.99, 3.5, 4.17]),
  mk("ref", "Refrigerante 2 L", "Bebidas", "garrafa", [9.49, 11.36, 12.48]),
  mk("suco", "Suco / refresco (crianças)", "Bebidas", "litro", [5, 7, 10], true),
  mk("agua", "Água mineral 1,5 L", "Bebidas", "garrafa", [3.1, 3.9, 5.5]),
  mk("gelo", "Gelo em cubos (saco 5 kg)", "Bebidas", "saco", [11.99, 12.99, 13.99]),
  mk("copos", "Copos descartáveis 200 ml (pacote c/ 100)", "Descartáveis e limpeza", "pacote", [4.15, 6.23, 9.03]),
  mk("pratos", "Pratos descartáveis (pacote c/ 10)", "Descartáveis e limpeza", "pacote", [1.36, 2, 3.03]),
  mk("talher", "Talheres descartáveis (pacote c/ 50)", "Descartáveis e limpeza", "pacote", [5, 8, 12], true),
  mk("guard", "Guardanapos (pacote c/ 50)", "Descartáveis e limpeza", "pacote", [2.5, 4, 7], true),
  mk("lixo", "Sacos de lixo 100 L (pacote c/ 10)", "Descartáveis e limpeza", "pacote", [9, 13, 20], true),
  mk("churr", "Churrasqueiro", "Serviços extras", "evento", [250, 350, 500], true, false),
  mk("garc", "Garçom", "Serviços extras", "pessoa", [150, 200, 280], true, false),
  mk("salva", "Monitor / salva-vidas da piscina", "Serviços extras", "pessoa", [200, 300, 450], true, false),
  mk("faxina", "Faxina pós-evento", "Serviços extras", "evento", [150, 250, 400], true, false),
  mk("som", "Caixa de som / som ambiente", "Serviços extras", "evento", [100, 200, 350], true, false),
];

export function cloneItem(it: Item): Item {
  return { ...it, p: [it.p[0], it.p[1], it.p[2]] };
}

export function defaultItems(): Item[] {
  return ITEMS0.map(cloneItem);
}

export function up(x: number, s: number): number {
  return +(Math.ceil(x / s - 1e-9) * s).toFixed(4);
}

export function brl(n: number): string {
  const s = Math.abs(n).toFixed(2);
  const parts = s.split(".");
  return (n < 0 ? "-" : "") + "R$ " + parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + parts[1];
}

export function fq(n: number): string {
  const r = Math.round(n * 100) / 100;
  if (Number.isInteger(r)) return String(r);
  return (Math.round(n * 10) / 10).toFixed(1).replace(".", ",");
}

export function fin(n: number): string {
  return String(Math.round(n * 10000) / 10000).replace(".", ",");
}

export function pn(s: string): number | null {
  const t = s.trim().replace(",", ".");
  if (t === "") return 0;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function fdate(s: string): string {
  const p = s.split("-");
  return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : s;
}

export function cleanName(nome: string): string {
  return nome.replace(/ \(.*\)$/, "").replace(/ 350 ml$/, "");
}

export function clampBase(base: number): number {
  return Math.min(2, Math.max(0, base));
}

export function mixSum(r: Rates): number {
  return r.mixPic + r.mixMam + r.mixCos + r.mixLin + r.mixFra;
}

export interface Row {
  it: Item;
  qty: number;
  auto: number;
  sub: P3;
}

export interface Calc {
  A: number;
  K: number;
  D: number;
  Pn: number;
  meatKg: number;
  rows: Row[];
  tot: P3;
  extras: P3;
  itens: P3;
  cat: Record<string, P3>;
  preco: P3;
  lucro: P3;
  porPessoa: P3;
  custoPessoa: P3;
}

export function compute(ev: Ev, r: Rates, items: Item[]): Calc {
  const A = ev.split ? ev.H + ev.M : ev.A;
  const K = ev.K;
  const D = Math.min(ev.D, A);
  const Pn = A + K;
  const eq = A + K * r.kidF;
  const h = ev.horas;
  const seg = 1 + r.seg / 100;
  const extraH = Math.max(0, h - r.horasBase);
  const g =
    (ev.split ? ev.H * r.carneH + ev.M * r.carneM : A * r.carneA) +
    K * r.carneK +
    extraH * (A * r.extraA + K * r.extraK);
  const meatKg = (g * seg) / 1000;
  const auto = (id: string): number => {
    switch (id) {
      case "picanha":
        return up((meatKg * r.mixPic) / 100, 0.1);
      case "mam":
        return up((meatKg * r.mixMam) / 100, 0.1);
      case "cost":
        return up((meatKg * r.mixCos) / 100, 0.1);
      case "ling":
        return up((meatKg * r.mixLin) / 100, 0.1);
      case "fra":
        return up((meatKg * r.mixFra) / 100, 0.1);
      case "queijo":
        return up((eq * r.queijo) / 1000, 0.1);
      case "pao":
        return Math.ceil((eq * r.pao) / Math.max(1, r.paoPack) - 1e-9);
      case "farinha":
        return up((eq * r.farofa) / 1000, 0.1);
      case "arroz":
        return up((eq * r.arroz) / 1000, 0.1);
      case "vina":
        return up((eq * r.vina) / 1000, 0.1);
      case "carvao":
        return Math.max(3, Math.ceil(meatKg * r.carvao - 1e-9));
      case "sal":
        return Math.max(1, Math.ceil((meatKg * r.sal) / 1000 - 1e-9));
      case "acend":
        return 1 + Math.floor(Pn / 50);
      case "temp":
        return 1;
      case "cerv":
        return Math.ceil((D * h * r.cerv * seg) / 0.35 - 1e-9);
      case "ref":
        return Math.ceil(((A * h * r.refA + K * h * r.refK) * seg) / 2 - 1e-9);
      case "suco":
        return up(K * h * r.suco * seg, 0.5);
      case "agua":
        return Math.ceil((Pn * h * r.agua * seg) / 1.5 - 1e-9);
      case "gelo":
        return Math.ceil((Pn * r.gelo) / 5 - 1e-9);
      case "copos":
        return Math.ceil((Pn * r.copos) / 100 - 1e-9);
      case "pratos":
        return Math.ceil((Pn * r.pratos) / 10 - 1e-9);
      case "talher":
        return Math.ceil((Pn * r.talher) / 50 - 1e-9);
      case "guard":
        return Math.ceil((Pn * r.guard) / 50 - 1e-9);
      case "lixo":
        return Math.max(1, Math.ceil(Pn / Math.max(1, r.lixo) - 1e-9));
      case "garc":
        return Math.max(1, Math.ceil(Pn / Math.max(1, r.garcom) - 1e-9));
      default:
        return 1;
    }
  };
  const rows: Row[] = items.map((it) => {
    const a = it.custom ? (it.qty ?? 0) : auto(it.id);
    const qty = it.custom ? a : it.ov !== null ? it.ov : a;
    return { it, qty, auto: a, sub: [qty * it.p[0], qty * it.p[1], qty * it.p[2]] as P3 };
  });
  const cat: Record<string, P3> = {};
  const itens: P3 = [0, 0, 0];
  const extras: P3 = [0, 0, 0];
  for (const w of rows) {
    if (!w.it.on) continue;
    if (!cat[w.it.cat]) cat[w.it.cat] = [0, 0, 0];
    for (let l = 0; l < 3; l++) {
      cat[w.it.cat][l] += w.sub[l];
      if (w.it.cat === "Serviços extras") extras[l] += w.sub[l];
      else itens[l] += w.sub[l];
    }
  }
  const tot: P3 = [itens[0] + extras[0], itens[1] + extras[1], itens[2] + extras[2]];
  const m = 1 + ev.margem / 100;
  const pr = (l: number) => up(tot[l] * m + ev.aluguel, 10);
  const preco: P3 = [pr(0), pr(1), pr(2)];
  const lucro: P3 = [preco[0] - tot[0], preco[1] - tot[1], preco[2] - tot[2]];
  const den = Math.max(1, Pn);
  return {
    A,
    K,
    D,
    Pn,
    meatKg,
    rows,
    tot,
    extras,
    itens,
    cat,
    preco,
    lucro,
    porPessoa: [preco[0] / den, preco[1] / den, preco[2] / den] as P3,
    custoPessoa: [tot[0] / den, tot[1] / den, tot[2] / den] as P3,
  };
}

export interface DetailLine {
  cat: string;
  text: string;
}

export function categoryDetails(c: Calc, sep: string): DetailLine[] {
  const out: DetailLine[] = [];
  for (const cat of CATS) {
    if (cat === "Serviços extras") continue;
    const rs = c.rows.filter((w) => w.it.on && w.it.cat === cat && w.qty > 0);
    if (!rs.length) continue;
    out.push({
      cat,
      text: rs.map((w) => cleanName(w.it.nome) + " " + fq(w.qty) + " " + w.it.un).join(sep),
    });
  }
  return out;
}

export function extrasOn(c: Calc): Row[] {
  return c.rows.filter((w) => w.it.on && w.it.cat === "Serviços extras");
}

export function buildQuote(ev: Ev, c: Calc): string {
  const base = clampBase(ev.base);
  const nome = ev.cliente.trim() || "Cliente";
  const lines: string[] = [];
  lines.push("🔥🏊 " + MARCA.toUpperCase());
  lines.push("Orçamento: casa com piscina + churrasco + bebidas");
  lines.push("");
  lines.push("Cliente: " + nome);
  if (ev.data) lines.push("Data: " + fdate(ev.data));
  lines.push("Convidados: " + c.A + " adultos + " + c.K + " crianças (" + c.Pn + " pessoas)");
  lines.push("Duração: " + fq(ev.horas) + " horas");
  lines.push("");
  lines.push("O que está incluso:");
  lines.push("• Casa com piscina para a festa (" + fq(ev.horas) + " h)");
  if (ev.detalhe) {
    for (const line of categoryDetails(c, "; ")) lines.push("• " + line.cat + ": " + line.text);
  } else {
    lines.push("• Churrasco completo (~" + fq(c.meatKg) + " kg de carnes), carvão e acompanhamentos");
    lines.push("• Bebidas (cerveja, refrigerante, suco, água e gelo) e descartáveis");
  }
  const ex = extrasOn(c);
  if (ex.length) {
    lines.push("• Serviços: " + ex.map((w) => w.it.nome + (w.qty > 1 ? " (" + fq(w.qty) + ")" : "")).join("; "));
  }
  lines.push("");
  lines.push("VALOR TOTAL: " + brl(c.preco[base]));
  lines.push("Por pessoa: " + brl(c.porPessoa[base]));
  lines.push("");
  lines.push(ev.cond);
  return lines.join("\n");
}

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

export function sanitizeEv(raw: unknown): Ev {
  const e = (raw && typeof raw === "object" ? raw : {}) as Partial<Ev>;
  return {
    cliente: typeof e.cliente === "string" ? e.cliente : EV0.cliente,
    data: typeof e.data === "string" ? e.data : EV0.data,
    H: num(e.H, EV0.H),
    M: num(e.M, EV0.M),
    A: num(e.A, EV0.A),
    K: num(e.K, EV0.K),
    D: num(e.D, EV0.D),
    horas: num(e.horas, EV0.horas),
    aluguel: num(e.aluguel, EV0.aluguel),
    margem: num(e.margem, EV0.margem),
    base: num(e.base, EV0.base),
    split: typeof e.split === "boolean" ? e.split : EV0.split,
    cond: typeof e.cond === "string" ? e.cond : EV0.cond,
    detalhe: typeof e.detalhe === "boolean" ? e.detalhe : EV0.detalhe,
  };
}

export function sanitizeRates(raw: unknown): Rates {
  const out: Rates = { ...R0 };
  if (!raw || typeof raw !== "object") return out;
  const src = raw as Rates;
  for (const d of RATE_DEFS) {
    const v = src[d.k];
    if (typeof v === "number" && Number.isFinite(v)) out[d.k] = v;
  }
  return out;
}

function isItem(raw: unknown): raw is Item {
  if (!raw || typeof raw !== "object") return false;
  const i = raw as Item;
  return (
    typeof i.id === "string" &&
    typeof i.nome === "string" &&
    typeof i.cat === "string" &&
    typeof i.un === "string" &&
    Array.isArray(i.p) &&
    i.p.length === 3 &&
    i.p.every((n) => typeof n === "number" && Number.isFinite(n)) &&
    typeof i.on === "boolean"
  );
}

export function sanitizeItem(raw: Item): Item {
  return {
    id: raw.id,
    nome: raw.nome,
    cat: raw.cat,
    un: raw.un,
    p: [raw.p[0], raw.p[1], raw.p[2]],
    on: raw.on,
    ov: typeof raw.ov === "number" && Number.isFinite(raw.ov) ? raw.ov : null,
    custom: raw.custom === true ? true : undefined,
    qty: typeof raw.qty === "number" && Number.isFinite(raw.qty) ? raw.qty : undefined,
    est: raw.est === true ? true : undefined,
  };
}

export function sanitizeItems(raw: unknown): Item[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  if (!raw.every(isItem)) return null;
  return raw.map((it) => sanitizeItem(it));
}

function isSaved(raw: unknown): raw is Saved {
  if (!raw || typeof raw !== "object") return false;
  const s = raw as Saved;
  return typeof s.id === "string" && typeof s.nome === "string" && typeof s.quando === "number" && s.ev && Array.isArray(s.items);
}

export interface Persisted {
  ev: Ev;
  r: Rates;
  items: Item[];
  saved: Saved[];
}

export function parsePersisted(raw: string | null): Persisted | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as { ev?: unknown; r?: unknown; items?: unknown; saved?: unknown };
    const items = sanitizeItems(d.items);
    const saved: Saved[] = [];
    if (Array.isArray(d.saved)) {
      for (const entry of d.saved) {
        if (!isSaved(entry)) continue;
        const entryItems = sanitizeItems(entry.items);
        if (!entryItems) continue;
        saved.push({
          id: entry.id,
          nome: entry.nome,
          quando: entry.quando,
          preco: num(entry.preco, 0),
          ev: sanitizeEv(entry.ev),
          r: sanitizeRates(entry.r),
          items: entryItems,
        });
      }
    }
    return {
      ev: sanitizeEv(d.ev),
      r: sanitizeRates(d.r),
      items: items ?? defaultItems(),
      saved,
    };
  } catch {
    return null;
  }
}

export function storageAvailable(): boolean {
  try {
    const s = globalThis.localStorage;
    if (!s) return false;
    s.setItem("bm-test", "1");
    s.removeItem("bm-test");
    return true;
  } catch {
    return false;
  }
}

export function loadPersisted(): { persist: boolean; data: Persisted | null } {
  if (!storageAvailable()) return { persist: false, data: null };
  try {
    return { persist: true, data: parsePersisted(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return { persist: false, data: null };
  }
}

export function snapshotSaved(nome: string, preco: number, ev: Ev, r: Rates, items: Item[]): Saved {
  return {
    id: "s" + Date.now(),
    nome,
    quando: Date.now(),
    preco,
    ev: { ...ev },
    r: { ...r },
    items: items.map(cloneItem),
  };
}

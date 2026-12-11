import { describe, expect, it } from "vitest";
import {
  EV0,
  R0,
  brl,
  buildQuote,
  compute,
  defaultItems,
  fq,
  parsePersisted,
  snapshotSaved,
  up,
  type Item,
} from "./model";

function qty(id: string, items = defaultItems(), ev = EV0, r = R0) {
  const c = compute(ev, r, items);
  const row = c.rows.find((w) => w.it.id === id);
  if (!row) throw new Error("missing " + id);
  return row;
}

describe("festa de referência", () => {
  const items = defaultItems();
  const c = compute(EV0, R0, items);

  it("conta pessoas, carne, cerveja e carvão", () => {
    expect(c.A).toBe(30);
    expect(c.K).toBe(8);
    expect(c.D).toBe(24);
    expect(c.Pn).toBe(38);
    expect(c.meatKg).toBeCloseTo(16.082, 6);
    expect(fq(c.meatKg)).toBe("16,1");
    expect(qty("cerv").qty).toBe(182);
    expect(qty("carvao").qty).toBe(17);
  });

  it("arredonda cada corte e cada compra como o protótipo", () => {
    const expected: Record<string, number> = {
      picanha: 4.1,
      mam: 2.5,
      cost: 1.7,
      ling: 4.1,
      fra: 4.1,
      queijo: 2.1,
      pao: 7,
      farinha: 2.1,
      arroz: 2.4,
      vina: 3.4,
      carvao: 17,
      sal: 1,
      acend: 1,
      temp: 1,
      cerv: 182,
      ref: 12,
      suco: 6.5,
      agua: 21,
      gelo: 8,
      copos: 2,
      pratos: 8,
      talher: 2,
      guard: 4,
      lixo: 2,
      churr: 1,
      garc: 2,
      salva: 1,
      faxina: 1,
      som: 1,
    };
    for (const [id, n] of Object.entries(expected)) expect(qty(id).qty, id).toBe(n);
  });

  it("fecha custo e preço sugerido ao cliente", () => {
    expect(Math.abs(c.tot[0] - 1870)).toBeLessThan(1);
    expect(Math.abs(c.tot[1] - 2300)).toBeLessThan(1);
    expect(Math.abs(c.tot[2] - 2868)).toBeLessThan(1);
    expect(c.preco).toEqual([4240, 4790, 5530]);
    expect(brl(c.tot[0])).toBe("R$ 1.870,30");
    expect(brl(c.tot[1])).toBe("R$ 2.299,71");
    expect(brl(c.tot[2])).toBe("R$ 2.868,25");
    expect(brl(c.preco[0])).toBe("R$ 4.240,00");
    expect(brl(c.preco[1])).toBe("R$ 4.790,00");
    expect(brl(c.preco[2])).toBe("R$ 5.530,00");
    expect(c.preco[0]).toBe(up(c.tot[0] * 1.3 + 1800, 10));
    expect(c.preco[1]).toBe(up(c.tot[1] * 1.3 + 1800, 10));
    expect(c.preco[2]).toBe(up(c.tot[2] * 1.3 + 1800, 10));
  });

  it("não soma serviço extra desligado", () => {
    expect(c.extras).toEqual([0, 0, 0]);
    const ligou: Item[] = items.map((it) => (it.id === "churr" ? { ...it, on: true } : it));
    const next = compute(EV0, R0, ligou);
    expect(next.tot[0]).toBeCloseTo(c.tot[0] + 250, 6);
    expect(next.tot[1]).toBeCloseTo(c.tot[1] + 350, 6);
    expect(next.tot[2]).toBeCloseTo(c.tot[2] + 500, 6);
  });

  it("respeita quantidade manual e o total das linhas", () => {
    const edited = items.map((it) => (it.id === "cerv" ? { ...it, ov: 10 } : it));
    const next = compute(EV0, R0, edited);
    const beer = next.rows.find((w) => w.it.id === "cerv");
    expect(beer?.qty).toBe(10);
    expect(beer?.auto).toBe(182);
    const sum = [0, 0, 0];
    for (const w of c.rows) {
      if (!w.it.on) continue;
      sum[0] += w.sub[0];
      sum[1] += w.sub[1];
      sum[2] += w.sub[2];
    }
    expect(sum[0]).toBeCloseTo(c.tot[0], 6);
    expect(sum[1]).toBeCloseTo(c.tot[1], 6);
    expect(sum[2]).toBeCloseTo(c.tot[2], 6);
  });
});

describe("variações da festa", () => {
  it("separa homem e mulher e limita quem bebe ao número de adultos", () => {
    const split = compute({ ...EV0, split: true, H: 20, M: 10, D: 100 }, R0, defaultItems());
    expect(split.A).toBe(30);
    expect(split.D).toBe(30);
    expect(split.meatKg).toBeCloseTo(16.632, 6);
    expect(split.rows.find((w) => w.it.id === "cerv")?.qty).toBe(227);
  });

  it("escreve o texto de WhatsApp no nível médio", () => {
    const c = compute(EV0, R0, defaultItems());
    const text = buildQuote(EV0, c);
    expect(text.startsWith("🔥🏊 BRASA & MERGULHO")).toBe(true);
    expect(text).toContain("Cerveja lata 182 lata");
    expect(text).toContain("Carvão 17 kg");
    expect(text).toContain("VALOR TOTAL: R$ 4.790,00");
    expect(text).toContain(EV0.cond);
    const curto = buildQuote({ ...EV0, detalhe: false, base: 0, cliente: "Ana", data: "2026-12-20" }, c);
    expect(curto).toContain("Cliente: Ana");
    expect(curto).toContain("Data: 20/12/2026");
    expect(curto).toContain("~16,1 kg de carnes");
    expect(curto).toContain("VALOR TOTAL: R$ 4.240,00");
  });
});

describe("persistência", () => {
  it("relê evento, preço editado e premissa", () => {
    const items = defaultItems().map((it) => (it.id === "picanha" ? { ...it, p: [10, 20, 30] as [number, number, number] } : it));
    const saved = snapshotSaved("Churrasco da Ana", 4240, { ...EV0, cliente: "Ana" }, { ...R0, carneA: 500 }, items);
    const raw = JSON.stringify({ ev: { ...EV0, margem: 40 }, r: { carneA: 450 }, items, saved: [saved] });
    const back = parsePersisted(raw);
    expect(back?.ev.margem).toBe(40);
    expect(back?.ev.aluguel).toBe(1800);
    expect(back?.r.carneA).toBe(450);
    expect(back?.r.cerv).toBe(0.4);
    expect(back?.items.find((it) => it.id === "picanha")?.p).toEqual([10, 20, 30]);
    expect(back?.saved[0]?.nome).toBe("Churrasco da Ana");
    expect(back?.saved[0]?.ev.cliente).toBe("Ana");
    saved.ev.cliente = "mudou na memória";
    expect(back?.saved[0]?.ev.cliente).toBe("Ana");
  });

  it("ignora JSON corrompido", () => {
    expect(parsePersisted("não é json")).toBeNull();
    expect(parsePersisted(null)).toBeNull();
  });
});

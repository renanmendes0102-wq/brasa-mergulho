import { useCallback, useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  CATS,
  COND,
  EV0,
  HINT_KEY,
  LV,
  MARCA,
  RATE_DEFS,
  RATE_GROUPS,
  R0,
  STORAGE_KEY,
  brl,
  buildQuote,
  categoryDetails,
  clampBase,
  cloneItem,
  compute,
  defaultItems,
  extrasOn,
  fdate,
  fin,
  fq,
  loadPersisted,
  mixSum,
  pn,
  snapshotSaved,
  up,
  type Ev,
  type Item,
  type P3,
  type Rates,
  type Saved,
} from "./model";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const BAR: Record<string, string> = {
  Carnes: "#C2410C",
  Acompanhamentos: "#0B6E78",
  "Fogo e tempero": "#FF8A3D",
  Bebidas: "#2BC4D4",
  "Descartáveis e limpeza": "#074A52",
  "Serviços extras": "#9A3412",
  Personalizados: "#0E7490",
};

function Logo({ size }: { size: number }) {
  const id = "bm" + useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="Logo Brasa e Mergulho">
      <defs>
        <clipPath id={id}>
          <circle cx="32" cy="32" r="30" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="30" fill="#2BC4D4" />
      <g clipPath={`url(#${id})`}>
        <path d="M2 42 Q12 35 22 42 T42 42 T62 42 V64 H2 Z" fill="#0B6E78" />
        <path d="M2 50 Q12 44 22 50 T42 50 T62 50 V64 H2 Z" fill="#074A52" />
      </g>
      <path d="M32 6 C37 15 45 20 41 30 C39 35 35 37 32 37 C28 37 24 34 25 28 C26 23 30 21 30 16 C30 11 32 6 32 6 Z" fill="#C2410C" />
      <path d="M32 18 C35 23 38 25 36 30 C35 33 33 34 32 34 C30 34 28 32 29 29 C30 26 32 24 32 18 Z" fill="#FF8A3D" />
      <circle cx="32" cy="32" r="30" fill="none" stroke="#FFE9C7" strokeWidth="2" />
    </svg>
  );
}

function NumInput({ value, onChange, prefix, suffix, label, grow }: { value: number; onChange: (n: number) => void; prefix?: string; suffix?: string; label: string; grow?: boolean }) {
  const [txt, setTxt] = useState(fin(value));
  useEffect(() => {
    if (pn(txt) !== value) setTxt(fin(value));
    // Só reage ao valor externo, para não apagar o que a pessoa está digitando.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <label className={grow ? "num grow" : "num"}>
      {prefix ? <span className="affix">{prefix}</span> : null}
      <input
        aria-label={label}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={txt}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          setTxt(e.target.value);
          const n = pn(e.target.value);
          if (n !== null) onChange(n);
        }}
      />
      {suffix ? <span className="affix">{suffix}</span> : null}
    </label>
  );
}

function Stepper({ value, onChange, step = 1, label, suffix, min = 0 }: { value: number; onChange: (n: number) => void; step?: number; label: string; suffix?: string; min?: number }) {
  const set = (n: number) => onChange(Math.max(min, Math.round(n * 10000) / 10000));
  return (
    <div className="stepper">
      <button type="button" className="step-btn" aria-label={"Diminuir " + label} onClick={() => set(value - step)}>−</button>
      <NumInput value={value} onChange={set} label={label} suffix={suffix} grow />
      <button type="button" className="step-btn" aria-label={"Aumentar " + label} onClick={() => set(value + step)}>+</button>
    </div>
  );
}

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      {children}
      {hint ? <div className="hint">{hint}</div> : null}
    </div>
  );
}

function Card({ title, sub, children }: { title?: string; sub?: string; children: ReactNode }) {
  return (
    <section className="card">
      {title ? (
        <div>
          <h2>{title}</h2>
          {sub ? <p className="sub">{sub}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

function Btn({ label, onClick, kind = "main", full, type = "button" }: { label: string; onClick?: () => void; kind?: "main" | "alt" | "quiet" | "danger"; full?: boolean; type?: "button" | "submit" }) {
  return (
    <button type={type} className={`btn btn-${kind}${full ? " full" : ""}`} onClick={onClick}>
      {label}
    </button>
  );
}

function AddItem({ onAdd }: { onAdd: (it: Item) => void }) {
  const [nome, setNome] = useState("");
  const [un, setUn] = useState("un");
  const [qty, setQty] = useState(1);
  const [p, setP] = useState<P3>([0, 0, 0]);
  return (
    <Card title="Adicionar item" sub="Sobremesa, decoração, lenha, piscina extra… o que precisar.">
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (!nome.trim()) return;
          onAdd({ id: "c" + Date.now(), nome: nome.trim(), cat: "Personalizados", un: un.trim() || "un", p, on: true, ov: null, custom: true, qty });
          setNome("");
          setQty(1);
          setP([0, 0, 0]);
        }}
      >
        <Field label="Nome do item">
          <input className="text-input" aria-label="Nome do item" value={nome} placeholder="Ex.: Melancia" onChange={(e) => setNome(e.target.value)} />
        </Field>
        <div className="grid-2">
          <Field label="Unidade">
            <input className="text-input" aria-label="Unidade" value={un} onChange={(e) => setUn(e.target.value)} />
          </Field>
          <Field label="Quantidade">
            <NumInput value={qty} onChange={setQty} label="Quantidade do novo item" />
          </Field>
        </div>
        <div className="prices">
          {LV.map((n, l) => (
            <Field key={n} label={n}>
              <NumInput
                value={p[l]}
                prefix="R$"
                label={"Preço " + n}
                onChange={(v) =>
                  setP((o) => {
                    const c: P3 = [o[0], o[1], o[2]];
                    c[l] = v;
                    return c;
                  })
                }
              />
            </Field>
          ))}
        </div>
        <Btn type="submit" label="+ Adicionar à lista" />
      </form>
    </Card>
  );
}

function Help({ onClose, installed, canPrompt, onInstall }: { onClose: () => void; installed: boolean; canPrompt: boolean; onInstall: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="help-screen" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div className="help-card">
        <h2 id="help-title">Instalar o app</h2>
        <p className="sub">Funciona no Android e no iPhone, abre em tela cheia e continua no aparelho sem internet.</p>
        {installed ? <p className="installed-note">Este aparelho já está com o app instalado. Eventos, preços e premissas ficam aqui.</p> : null}
        <section className="help-block" id="ajuda-android">
          <h3>Android (Chrome)</h3>
          <p>É o caminho mais direto. O botão abaixo usa a instalação do próprio Chrome.</p>
          {canPrompt ? <Btn label="Instalar app" onClick={onInstall} /> : <p className="hint">Se o Chrome ainda não liberou a instalação automática, use o menu.</p>}
          <ol className="steps">
            <li>Abra esta página no Chrome.</li>
            <li>Toque em <b>Instalar app</b>. Se abrir este guia de novo, toque no menu <b>⋮</b> e escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li>
            <li>Confirme. O ícone da chama sobre as ondas aparece na tela inicial e na gaveta de apps.</li>
            <li>A primeira abertura precisa de internet. Depois o app abre offline.</li>
          </ol>
        </section>
        <section className="help-block" id="ajuda-iphone">
          <h3>Como instalar no iPhone</h3>
          <p>No iPhone a instalação é pelo Safari, com o botão Compartilhar. O Chrome do iPhone não coloca o app na tela de início.</p>
          <ol className="steps">
            <li>Abra esta página no Safari.</li>
            <li>Toque em Compartilhar, o quadrado com a seta para cima, na barra de baixo.</li>
            <li>Role a lista e toque em <b>Adicionar à Tela de Início</b>.</li>
            <li>Confira o nome Brasa &amp; Mergulho e toque em Adicionar.</li>
            <li>Abra pelo ícone. A primeira vez precisa de internet; depois funciona offline.</li>
          </ol>
          <div className="ios-mock" aria-hidden="true">
            <span>Adicionar à Tela de Início</span>
            <svg viewBox="0 0 24 24" width="22" height="22">
              <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="#074A52" strokeWidth="1.8" />
              <path d="M12 8 v8 M8 12 h8" stroke="#074A52" strokeWidth="1.8" />
            </svg>
          </div>
        </section>
        <button ref={closeRef} type="button" className="btn btn-main" onClick={onClose}>Entendi</button>
      </div>
    </div>
  );
}

const TABS = ["Evento", "Itens", "Resumo", "Orçamento", "Salvos"];

export default function App() {
  const boot = useState(loadPersisted)[0];
  const [ev, setEv] = useState<Ev>(boot.data?.ev ?? { ...EV0 });
  const [r, setR] = useState<Rates>(boot.data?.r ?? { ...R0 });
  const [items, setItems] = useState<Item[]>(boot.data?.items ?? defaultItems());
  const [saved, setSaved] = useState<Saved[]>(boot.data?.saved ?? []);
  const [persist] = useState(boot.persist);
  const [tab, setTab] = useState(0);
  const [nomeSave, setNomeSave] = useState("");
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [ajuda, setAjuda] = useState(false);
  const [toast, setToast] = useState("");
  const [online, setOnline] = useState(() => navigator.onLine);
  const [typing, setTyping] = useState(false);
  const [hintOff, setHintOff] = useState(() => {
    try {
      return localStorage.getItem(HINT_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [standalone, setStandalone] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const skipSave = useRef(true);

  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    if (!persist) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ev, r, items, saved }));
    } catch {
      /* cota cheia */
    }
  }, [ev, r, items, saved, persist]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(display-mode: standalone)");
    const sync = () => {
      const ios = (navigator as Navigator & { standalone?: boolean }).standalone === true;
      setStandalone(mq.matches || ios);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onDone = () => {
      setDeferred(null);
      setInstalled(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onDone);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onDone);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    const timer = { id: 0 };
    const onIn = (e: FocusEvent) => {
      const t = e.target;
      if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) {
        window.clearTimeout(timer.id);
        setTyping(true);
        window.setTimeout(() => t.scrollIntoView({ block: "center", behavior: "smooth" }), 80);
      }
    };
    const onOut = () => {
      timer.id = window.setTimeout(() => setTyping(false), 120);
    };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
      window.clearTimeout(timer.id);
    };
  }, []);

  const c = useMemo(() => compute(ev, r, items), [ev, r, items]);
  const base = clampBase(ev.base);
  const nome = ev.cliente.trim() || "Cliente";
  const sumP = mixSum(r);
  const quoteText = useMemo(() => buildQuote(ev, c), [ev, c]);
  const details = useMemo(() => categoryDetails(c, " · "), [c]);
  const extras = useMemo(() => extrasOn(c), [c]);
  const setE = (p: Partial<Ev>) => setEv((o) => ({ ...o, ...p }));
  const setRate = (k: string, v: number) => setR((o) => ({ ...o, [k]: v }));
  const updItem = (id: string, p: Partial<Item>) => setItems((o) => o.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const setPrice = (id: string, level: number, v: number) =>
    setItems((o) =>
      o.map((i) => {
        if (i.id !== id) return i;
        const next: P3 = [i.p[0], i.p[1], i.p[2]];
        next[level] = v;
        return { ...i, p: next };
      }),
    );

  const closeHelp = useCallback(() => setAjuda(false), []);
  const promptInstall = useCallback(async () => {
    if (!deferred) {
      setAjuda(true);
      return;
    }
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      setDeferred(null);
      if (choice.outcome === "accepted") setInstalled(true);
    } catch {
      setAjuda(true);
    }
  }, [deferred]);

  const dismissHint = () => {
    setHintOff(true);
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {
      /* ignora */
    }
  };

  async function copyQuote() {
    try {
      await navigator.clipboard.writeText(quoteText);
      setToast("Copiado. Cole na conversa do WhatsApp.");
      return;
    } catch {
      /* tenta o modo antigo */
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = quoteText;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "0";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) {
        setToast("Copiado. Cole na conversa do WhatsApp.");
        return;
      }
    } catch {
      /* segue */
    }
    if (preRef.current) {
      const range = document.createRange();
      range.selectNodeContents(preRef.current);
      const sel = getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    setToast("Não consegui copiar sozinho. O texto está selecionado.");
  }

  const qOf = (id: string) => c.rows.find((w) => w.it.id === id && w.it.on)?.qty ?? 0;
  const latas = qOf("cerv");
  const showInstall = !standalone && !installed;

  const tabEvento = (
    <>
      <Card title="Dados do evento" sub="Mude aqui e tudo recalcula na hora.">
        <Field label="Nome do cliente">
          <input className="text-input" aria-label="Nome do cliente" value={ev.cliente} placeholder="Ex.: Aniversário da Ana" onChange={(e) => setE({ cliente: e.target.value })} />
        </Field>
        <Field label="Data do evento">
          <input className="text-input" type="date" aria-label="Data do evento" value={ev.data} onChange={(e) => setE({ data: e.target.value })} />
        </Field>
        <button type="button" className={ev.split ? "toggle on" : "toggle"} aria-pressed={ev.split} onClick={() => setE({ split: !ev.split })}>
          {ev.split ? "✓ Separando homens e mulheres" : "Separar homens e mulheres (opcional)"}
        </button>
        {ev.split ? (
          <>
            <Field label="Homens"><Stepper value={ev.H} onChange={(n) => setE({ H: n })} label="homens" /></Field>
            <Field label="Mulheres"><Stepper value={ev.M} onChange={(n) => setE({ M: n })} label="mulheres" /></Field>
          </>
        ) : (
          <Field label="Adultos"><Stepper value={ev.A} onChange={(n) => setE({ A: n })} label="adultos" /></Field>
        )}
        <Field label="Crianças"><Stepper value={ev.K} onChange={(n) => setE({ K: n })} label="crianças" /></Field>
        <Field label="Adultos que bebem álcool" hint={"Máximo " + c.A + " (o total de adultos). Usando " + c.D + "."}>
          <Stepper value={ev.D} onChange={(n) => setE({ D: n })} label="adultos que bebem" />
        </Field>
        <Field label="Duração da festa (horas)">
          <Stepper value={ev.horas} onChange={(n) => setE({ horas: n })} label="horas" step={0.5} suffix="h" />
        </Field>
      </Card>
      <Card title="Preço e margem">
        <Field label="Aluguel da casa (R$)" hint="Valor que você cobra só pela casa com piscina. Entra no preço do cliente.">
          <NumInput value={ev.aluguel} onChange={(n) => setE({ aluguel: n })} prefix="R$" label="Aluguel da casa" />
        </Field>
        <Field label="Margem sobre o custo (%)" hint="Aplicada sobre comida, bebida e serviços. O aluguel é somado por cima.">
          <Stepper value={ev.margem} onChange={(n) => setE({ margem: n })} step={5} label="margem" suffix="%" />
        </Field>
      </Card>
      <Card title="Quantidades por pessoa (premissas)" sub="Padrões do churrasco brasileiro. Ajuste ao seu público.">
        {RATE_GROUPS.map((g) => (
          <div key={g} className="stack tight">
            <button type="button" className="group-btn" aria-expanded={!closed["r" + g]} onClick={() => setClosed((o) => ({ ...o, ["r" + g]: !o["r" + g] }))}>
              {closed["r" + g] ? "▸ " : "▾ "}
              {g}
            </button>
            {!closed["r" + g]
              ? RATE_DEFS.filter((d) => d.g === g).map((d) => (
                  <div key={d.k} className="stack tight">
                    <div className="field-label">{d.label}</div>
                    <Stepper value={r[d.k]} onChange={(n) => setRate(d.k, n)} step={d.step} label={d.label} suffix={d.un} />
                  </div>
                ))
              : null}
            {g === "Mix de carnes" && !closed["r" + g] ? (
              <div className={sumP === 100 ? "hint" : "warn"}>Soma do mix: {sumP}% {sumP === 100 ? "" : "(o ideal é 100%)"}</div>
            ) : null}
          </div>
        ))}
        <Btn kind="quiet" label="Restaurar premissas padrão" onClick={() => setR({ ...R0 })} />
      </Card>
    </>
  );

  const tabItens = (
    <>
      <Card>
        <p className="hint">Quantidade automática pelas premissas; toque no número pra ajustar. Preços de supermercado de SP (dez/2026): Mín = atacado/oferta, Méd = varejo comum, Máx = varejo caro. Itens marcados com ~ são estimativa: confira.</p>
      </Card>
      {CATS.map((cat) => {
        const rs = c.rows.filter((w) => w.it.cat === cat);
        if (!rs.length) return null;
        const ct = c.cat[cat] || [0, 0, 0];
        const shut = !!closed[cat];
        return (
          <div key={cat} className="stack">
            <button type="button" className="cat-btn" aria-expanded={!shut} onClick={() => setClosed((o) => ({ ...o, [cat]: !o[cat] }))}>
              <span>{shut ? "▸ " : "▾ "}{cat}</span>
              <span>Mín {brl(ct[0])} · Méd {brl(ct[1])} · Máx {brl(ct[2])}</span>
            </button>
            {!shut
              ? rs.map((w) => {
                  const it = w.it;
                  return (
                    <article key={it.id} className={it.on ? "item" : "item off"}>
                      <div className="item-top">
                        <div className="item-name">{it.nome}{it.est ? <span className="est" title="Estimativa — confira o preço"> ~</span> : null}</div>
                        <button type="button" className={it.on ? "chip" : "chip chip-on"} onClick={() => updItem(it.id, { on: !it.on })}>{it.on ? "Tirar" : "Incluir"}</button>
                        {it.custom ? (
                          <button type="button" className="chip chip-danger" onClick={() => setItems((o) => o.filter((i) => i.id !== it.id))}>Excluir</button>
                        ) : null}
                      </div>
                      {it.on ? (
                        <>
                          <Stepper
                            value={w.qty}
                            onChange={(n) => (it.custom ? updItem(it.id, { qty: n }) : updItem(it.id, { ov: n }))}
                            step={it.un === "kg" || it.un === "litro" ? 0.5 : 1}
                            label={"Quantidade de " + it.nome}
                            suffix={it.un}
                          />
                          {!it.custom && it.ov !== null ? (
                            <button type="button" className="linkish" onClick={() => updItem(it.id, { ov: null })}>↺ Voltar ao automático ({fq(w.auto)} {it.un})</button>
                          ) : null}
                          <div className="prices">
                            {LV.map((n, l) => (
                              <div key={n} className="price-col">
                                <div className="price-label">{n} · por {it.un}</div>
                                <NumInput value={it.p[l]} prefix="R$" label={"Preço " + n + " de " + it.nome} onChange={(v) => setPrice(it.id, l, v)} />
                                <div className="subtotal">{brl(w.sub[l])}</div>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : null}
                    </article>
                  );
                })
              : null}
          </div>
        );
      })}
      <AddItem onAdd={(it) => setItems((o) => [...o, it])} />
      <div className="row-actions">
        <Btn kind="quiet" label="Zerar ajustes de quantidade" onClick={() => setItems((o) => o.map((i) => ({ ...i, ov: null })))} />
        <Btn kind="quiet" label="Restaurar lista e preços de referência" onClick={() => setItems(defaultItems())} />
      </div>
    </>
  );

  const tile = (big: string, small: string, testId?: string) => (
    <div className="tile" data-testid={testId}>
      <div className="tile-big">{big}</div>
      <div className="tile-small">{small}</div>
    </div>
  );

  const barCats = CATS.filter((k) => c.cat[k] && c.cat[k][1] > 0);
  const maxBar = Math.max(1, ...barCats.map((k) => c.cat[k][1]));

  const tabResumo = (
    <>
      <Card title="Painel da festa">
        <div className="tiles">
          {tile(String(c.A), "adultos (" + c.D + " bebem)", "tile-adultos")}
          {tile(String(c.K), "crianças", "tile-criancas")}
          {tile(fq(c.meatKg) + " kg", "de carne no total", "tile-carne")}
          {tile(fq(latas) + " latas", "de cerveja (≈ " + fq(up(latas / 12, 0.5)) + " caixas c/ 12)", "tile-cerveja")}
          {tile(fq(qOf("ling")) + " kg", "de linguiça")}
          {tile(fq(qOf("carvao")) + " kg", "de carvão", "tile-carvao")}
          {tile(fq(qOf("ref")) + " un", "refrigerante 2 L")}
          {tile(fq(qOf("gelo")) + " sacos", "de gelo 5 kg")}
        </div>
      </Card>
      <div className="stack">
        {LV.map((n, l) => (
          <article key={n} className={l === 1 ? "price-card mid" : "price-card"} data-testid={"nivel-" + l}>
            <div className="eyebrow">{n.toUpperCase()}{l === 2 ? " (TOTAL)" : ""}</div>
            <div className="figure" data-testid={"custo-" + l}>{brl(c.tot[l])}</div>
            <div>custo total · {brl(c.custoPessoa[l])} por pessoa</div>
            <div className="rule" />
            <div>Preço sugerido ao cliente (custo + {fin(ev.margem)}% + aluguel {brl(ev.aluguel)})</div>
            <div className="figure lg" data-testid={"preco-" + l}>{brl(c.preco[l])}</div>
            <div>{brl(c.porPessoa[l])} por pessoa · sobra {brl(c.lucro[l])}</div>
          </article>
        ))}
      </div>
      <Card title="Custo por categoria">
        <div className="table-wrap">
          <table className="data">
            <caption className="sr-only">Custo por categoria nos três níveis de preço</caption>
            <thead>
              <tr>
                <th scope="col">Categoria</th>
                <th scope="col" className="amt">Mín</th>
                <th scope="col" className="amt">Méd</th>
                <th scope="col" className="amt">Máx</th>
              </tr>
            </thead>
            <tbody>
              {CATS.filter((k) => c.cat[k]).map((k) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td className="amt">{brl(c.cat[k][0])}</td>
                  <td className="amt">{brl(c.cat[k][1])}</td>
                  <td className="amt">{brl(c.cat[k][2])}</td>
                </tr>
              ))}
              <tr className="total">
                <th scope="row">Total</th>
                <td className="amt">{brl(c.tot[0])}</td>
                <td className="amt">{brl(c.tot[1])}</td>
                <td className="amt">{brl(c.tot[2])}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul className="bars" aria-label="Custo médio por categoria">
          {barCats.map((k) => (
            <li key={k} className="bar-row">
              <div className="bar-top">
                <span>{k}</span>
                <span>{brl(c.cat[k][1])}</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: (c.cat[k][1] / maxBar) * 100 + "%", background: BAR[k] || "#0B6E78" }} />
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <p className="hint">Preço sugerido = custo × (1 + margem) + aluguel, arredondado para cima em R$ 10. Serviços extras (churrasqueiro, garçom…) entram no custo quando incluídos na aba Itens.</p>
      </Card>
    </>
  );

  const tabOrc = (
    <>
      <Card title="Qual nível de preço usar?" sub="Base do valor que aparece pro cliente.">
        <div className="level-row">
          {LV.map((n, l) => (
            <button key={n} type="button" className={base === l ? "level on" : "level"} onClick={() => setE({ base: l })}>{n}</button>
          ))}
        </div>
        <button type="button" className={ev.detalhe ? "toggle on" : "toggle"} aria-pressed={ev.detalhe} onClick={() => setE({ detalhe: !ev.detalhe })}>
          {ev.detalhe ? "✓ Mostrando lista detalhada" : "Mostrar lista detalhada de itens"}
        </button>
        <Field label="Condições (editável)">
          <textarea className="textarea" aria-label="Condições" value={ev.cond} rows={4} onChange={(e) => setE({ cond: e.target.value })} />
        </Field>
      </Card>
      <article className="quote">
        <header className="quote-head">
          <Logo size={56} />
          <div>
            <div className="quote-brand">{MARCA.toUpperCase()}</div>
            <div>Orçamento · piscina + churrasco + bebidas</div>
          </div>
        </header>
        <div className="quote-body">
          <p><b>Cliente:</b> {nome}{ev.data ? " · " + fdate(ev.data) : ""}</p>
          <p><b>Convidados:</b> {c.A} adultos + {c.K} crianças ({c.Pn} pessoas)</p>
          <p><b>Duração:</b> {fq(ev.horas)} horas</p>
          <div className="quote-rule" />
          <p className="quote-kicker">O que está incluso</p>
          <p>🏊 Casa com piscina para a festa ({fq(ev.horas)} h)</p>
          {ev.detalhe ? (
            details.map((line) => (
              <p key={line.cat}><b>{line.cat}:</b> {line.text}</p>
            ))
          ) : (
            <>
              <p>🔥 Churrasco completo (~{fq(c.meatKg)} kg de carnes), carvão e acompanhamentos</p>
              <p>🍺 Cerveja, refrigerante, suco, água, gelo e descartáveis</p>
            </>
          )}
          {extras.length ? <p><b>Serviços:</b> {extras.map((w) => w.it.nome).join(" · ")}</p> : null}
          <div className="quote-total">
            <div>VALOR TOTAL</div>
            <div className="quote-price">{brl(c.preco[base])}</div>
            <div>{brl(c.porPessoa[base])} por pessoa</div>
          </div>
          <p className="quote-cond">{ev.cond}</p>
        </div>
      </article>
      <Card title="Copiar para o WhatsApp" sub="Toque em copiar e cole na conversa com o cliente.">
        <Btn label="Copiar texto para o WhatsApp" onClick={() => void copyQuote()} />
        <pre ref={preRef} className="pre">{quoteText}</pre>
      </Card>
    </>
  );

  const tabSalvos = (
    <>
      <Card title="Salvar este evento" sub={persist ? "Fica guardado neste aparelho, mesmo fechando a página." : "Aqui o salvamento só dura enquanto a página estiver aberta; copie o orçamento antes de sair."}>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const n = nomeSave.trim() || nome + (ev.data ? " · " + fdate(ev.data) : "");
            setSaved((o) => [snapshotSaved(n, c.preco[base], ev, r, items), ...o]);
            setNomeSave("");
            setToast("Evento salvo neste aparelho.");
          }}
        >
          <Field label="Nome do evento">
            <input className="text-input" aria-label="Nome do evento" value={nomeSave} placeholder={nome + (ev.data ? " · " + fdate(ev.data) : "")} onChange={(e) => setNomeSave(e.target.value)} />
          </Field>
          <Btn type="submit" label="💾 Salvar evento" />
        </form>
        <Btn kind="quiet" label="Começar evento novo (zerar)" onClick={() => { setEv({ ...EV0, cond: COND }); setR({ ...R0 }); setItems(defaultItems()); setTab(0); }} />
      </Card>
      {saved.length ? (
        saved.map((s) => (
          <Card key={s.id} title={s.nome} sub={"Salvo em " + new Date(s.quando).toLocaleDateString("pt-BR") + " · cliente paga " + brl(s.preco) + " · " + (s.ev.split ? s.ev.H + s.ev.M : s.ev.A) + " adultos + " + s.ev.K + " crianças"}>
            <div className="row-actions">
              <Btn kind="alt" full label="Abrir" onClick={() => { setEv({ ...EV0, ...s.ev }); setR({ ...R0, ...s.r }); setItems(s.items.map(cloneItem)); setTab(2); }} />
              <Btn kind="danger" full label="Excluir" onClick={() => setSaved((o) => o.filter((x) => x.id !== s.id))} />
            </div>
          </Card>
        ))
      ) : (
        <p className="hint center">Nenhum evento salvo ainda.</p>
      )}
    </>
  );

  const panels = [tabEvento, tabItens, tabResumo, tabOrc, tabSalvos];

  return (
    <>
      <div className="app" inert={ajuda ? true : undefined}>
        <header className="sticky">
          <div className="brand">
            <Logo size={64} />
            <div className="brand-text">
              <h1>{MARCA}</h1>
              <p>Casa de festa · piscina · churrasco · bebida gelada</p>
              <p className="brand-sub">Calculadora de eventos e orçamentos</p>
            </div>
          </div>
          <div className="install-row">
            {showInstall ? (
              <button type="button" className={deferred ? "install-btn ready" : "install-btn"} onClick={() => void promptInstall()}>
                Instalar app
              </button>
            ) : (
              <span className="installed-pill">App instalado</span>
            )}
            <button type="button" className="help-link" onClick={() => setAjuda(true)}>Como instalar</button>
          </div>
          <div className="tabs" role="tablist" aria-label="Seções">
            {TABS.map((n, i) => (
              <button key={n} type="button" role="tab" id={"tab-" + i} aria-selected={tab === i} className="tab" onClick={() => setTab(i)}>{n}</button>
            ))}
          </div>
        </header>
        {!online ? <div className="offline-banner" role="status">Sem internet. Dá para calcular e ver o que está salvo neste aparelho.</div> : null}
        {showInstall && !hintOff ? (
          <div className="install-banner">
            <button type="button" className="install-open" onClick={() => void promptInstall()}>No Android, toque em Instalar app. No iPhone, veja o passo a passo.</button>
            <button type="button" className="banner-x" aria-label="Fechar dica de instalação" onClick={dismissHint}>×</button>
          </div>
        ) : null}
        <main className="stack">
          <div role="tabpanel" aria-labelledby={"tab-" + tab}>
            {panels[tab]}
          </div>
        </main>
        {!typing ? (
          <div className="dock" role="region" aria-label="Resumo rápido de custos">
            <div className="dock-top">
              <span>{c.A} adultos + {c.K} crianças · {fq(ev.horas)} h</span>
              <span>Cliente: <b>{brl(c.preco[base])}</b></span>
            </div>
            <div className="dock-costs">
              {LV.map((n, l) => (
                <div key={n}>
                  <div>Custo {n.toLowerCase()}</div>
                  <b>{brl(c.tot[l])}</b>
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {toast ? <div className="toast" role="status">{toast}</div> : null}
      </div>
      {ajuda ? <Help onClose={closeHelp} installed={standalone || installed} canPrompt={!!deferred} onInstall={() => void promptInstall()} /> : null}
    </>
  );
}

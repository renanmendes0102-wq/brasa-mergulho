import { mkdirSync } from "node:fs";
import { chromium, devices } from "playwright-core";

const base = process.env.BASE_URL || "http://localhost:4173";
const out = process.env.SHOTS || "/opt/cursor/artifacts";
mkdirSync(out, { recursive: true });

const phone = devices["iPhone 13"];
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

function fail(msg) {
  throw new Error(msg);
}

async function shot(page, name) {
  await page.screenshot({ path: `${out}/${name}.png` });
}

const context = await browser.newContext({ ...phone, locale: "pt-BR", serviceWorkers: "allow" });
const page = await context.newPage();
await page.goto(base + "/index.html", { waitUntil: "networkidle" });
await page.getByRole("heading", { name: "Brasa & Mergulho" }).waitFor();

const install = page.getByRole("button", { name: "Instalar app" }).first();
if (!(await install.isVisible())) fail("Botão Instalar app não apareceu");
await shot(page, "tab_evento");

await page.getByRole("tab", { name: "Itens" }).click();
await page.getByLabel("Preço Mínimo de Picanha").evaluate((el) => el.scrollIntoView({ block: "center" }));
await shot(page, "tab_itens");

await page.getByRole("tab", { name: "Resumo" }).click();
await page.getByTestId("tile-carne").waitFor();
const text = await page.locator("body").innerText();
for (const needle of ["16,1 kg", "182 latas", "17 kg", "R$ 1.870,30", "R$ 2.299,71", "R$ 2.868,25", "R$ 4.240,00", "R$ 4.790,00", "R$ 5.530,00"]) {
  if (!text.includes(needle)) fail("Resumo sem " + needle);
}
await shot(page, "tab_resumo");
await page.getByTestId("preco-1").evaluate((el) => el.scrollIntoView({ block: "center" }));
await shot(page, "tab_resumo_precos");

await page.getByRole("tab", { name: "Orçamento" }).click();
await page.locator(".quote-price").waitFor();
await page.locator(".quote-price").evaluate((el) => el.scrollIntoView({ block: "center" }));
await shot(page, "tab_orcamento");

await page.getByRole("tab", { name: "Salvos" }).click();
await page.getByLabel("Nome do evento").fill("Churrasco da Ana");
await page.getByRole("button", { name: "Salvar evento" }).click();
await page.getByText("Churrasco da Ana").waitFor();
await page.getByRole("status").waitFor({ state: "hidden" });
await shot(page, "tab_salvos");

await page.getByRole("button", { name: "Como instalar" }).click();
await page.getByRole("heading", { name: "Como instalar no iPhone" }).waitFor();
await page.getByRole("heading", { name: "Android (Chrome)" }).waitFor();
await shot(page, "ajuda_instalar");
await page.getByRole("button", { name: "Entendi" }).click();
await page.getByRole("tab", { name: "Evento" }).click();

const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
if (overflow) fail("A página passou da largura do celular");

const tap = await page.locator(".step-btn").first().evaluate((el) => el.getBoundingClientRect().height);
if (tap < 44) fail("Alvo de toque pequeno: " + tap);

const meta = await page.evaluate(async () => {
  const link = document.querySelector('link[rel="manifest"]');
  const href = link?.getAttribute("href");
  const res = await fetch(href);
  const json = await res.json();
  const apple = document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute("href");
  const iconRes = await fetch(apple);
  const sizes = {};
  for (const icon of json.icons) {
    const img = new Image();
    img.src = new URL(icon.src, document.baseURI).href;
    await img.decode();
    sizes[icon.purpose + " " + icon.sizes] = img.naturalWidth + "x" + img.naturalHeight;
  }
  const sw = await fetch(new URL("./sw.js", document.baseURI));
  const swText = await sw.text();
  return {
    manifestStatus: res.status,
    type: res.headers.get("content-type"),
    name: json.name,
    lang: json.lang,
    display: json.display,
    start_url: json.start_url,
    theme: json.theme_color,
    prefer: json.prefer_related_applications,
    sizes,
    appleStatus: iconRes.status,
    capable: document.querySelector('meta[name="apple-mobile-web-app-capable"]')?.getAttribute("content"),
    statusBar: document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')?.getAttribute("content"),
    appleTitle: document.querySelector('meta[name="apple-mobile-web-app-title"]')?.getAttribute("content"),
    swOk: sw.ok && swText.includes("addEventListener(\"fetch\""),
  };
});
if (meta.name !== "Brasa & Mergulho") fail("Nome do manifest: " + meta.name);
if (meta.lang !== "pt-BR" || meta.display !== "standalone") fail("Manifest incompleto " + JSON.stringify(meta));
if (meta.prefer !== false) fail("prefer_related_applications deveria ser false");
if (meta.sizes["any 192x192"] !== "192x192") fail("Ícone 192: " + meta.sizes["any 192x192"]);
if (meta.sizes["any 512x512"] !== "512x512") fail("Ícone 512: " + meta.sizes["any 512x512"]);
if (meta.sizes["maskable 192x192"] !== "192x192") fail("Maskable 192");
if (meta.sizes["maskable 512x512"] !== "512x512") fail("Maskable 512");
if (meta.appleStatus !== 200 || meta.capable !== "yes" || meta.statusBar !== "black-translucent") fail("Metas iOS " + JSON.stringify(meta));
if (!meta.swOk) fail("Service worker sem fetch");
console.log("Manifest e ícones ok", meta.sizes);

await page.getByRole("tab", { name: "Evento" }).click();
const margem = page.getByRole("textbox", { name: "margem", exact: true });
if ((await margem.inputValue()) !== "30") fail("Margem inicial " + (await margem.inputValue()));
await page.getByRole("button", { name: "Aumentar margem" }).click();
await page.waitForFunction(() => {
  const raw = localStorage.getItem("brasa-mergulho-v1");
  return !!raw && JSON.parse(raw).ev?.margem === 35;
});
await page.reload({ waitUntil: "networkidle" });
if ((await page.getByRole("textbox", { name: "margem", exact: true }).inputValue()) !== "35") fail("Margem não sobreviveu ao reload");
await page.getByRole("tab", { name: "Itens" }).click();
const preco = page.getByLabel("Preço Mínimo de Picanha");
await preco.fill("10");
await preco.blur();
await page.waitForFunction(() => {
  const raw = localStorage.getItem("brasa-mergulho-v1");
  const item = raw && JSON.parse(raw).items?.find((it) => it.id === "picanha");
  return item?.p?.[0] === 10;
});
await page.reload({ waitUntil: "networkidle" });
await page.getByRole("tab", { name: "Itens" }).click();
if ((await page.getByLabel("Preço Mínimo de Picanha").inputValue()) !== "10") fail("Preço editado não ficou salvo");

await context.close();

const offline = await browser.newContext({ ...phone, locale: "pt-BR", serviceWorkers: "allow" });
const offPage = await offline.newPage();
await offPage.goto(base + "/index.html", { waitUntil: "domcontentloaded" });
await offPage.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 20000 }).catch(async () => {
  await offPage.reload({ waitUntil: "domcontentloaded" });
  await offPage.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 20000 });
});
await offline.setOffline(true);
await offPage.reload({ waitUntil: "domcontentloaded" });
await offPage.getByRole("heading", { name: "Brasa & Mergulho" }).waitFor();
await offPage.getByRole("tab", { name: "Resumo" }).click();
const offText = await offPage.locator("body").innerText();
if (!offText.includes("16,1 kg") || !offText.includes("R$ 4.790,00")) fail("Offline sem os números: " + offText.slice(0, 400));
if (!offText.includes("Sem internet")) fail("Faixa de offline não apareceu");
await shot(offPage, "offline_resumo");
await offline.close();
await browser.close();
console.log("E2E ok. Capturas em " + out);

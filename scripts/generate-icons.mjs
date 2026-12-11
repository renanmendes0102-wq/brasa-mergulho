import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");
const PAL = {
  teal: "#0B6E78",
  deep: "#074A52",
  aqua: "#2BC4D4",
  ember: "#C2410C",
  flame: "#FF8A3D",
  sand: "#FFE9C7",
};

function logo() {
  return `
    <circle cx="32" cy="32" r="30" fill="${PAL.aqua}"/>
    <clipPath id="bmc"><circle cx="32" cy="32" r="30"/></clipPath>
    <g clip-path="url(#bmc)">
      <path d="M2 42 Q12 35 22 42 T42 42 T62 42 V64 H2 Z" fill="${PAL.teal}"/>
      <path d="M2 50 Q12 44 22 50 T42 50 T62 50 V64 H2 Z" fill="${PAL.deep}"/>
    </g>
    <path d="M32 6 C37 15 45 20 41 30 C39 35 35 37 32 37 C28 37 24 34 25 28 C26 23 30 21 30 16 C30 11 32 6 32 6 Z" fill="${PAL.ember}"/>
    <path d="M32 18 C35 23 38 25 36 30 C35 33 33 34 32 34 C30 34 28 32 29 29 C30 26 32 24 32 18 Z" fill="${PAL.flame}"/>
    <circle cx="32" cy="32" r="30" fill="none" stroke="${PAL.sand}" stroke-width="2"/>
  `;
}

function iconSvg(size, fillRatio) {
  const drawn = size * fillRatio;
  const scale = drawn / 64;
  const offset = (size - drawn) / 2;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="${PAL.deep}"/>
  <g transform="translate(${offset.toFixed(3)} ${offset.toFixed(3)}) scale(${scale.toFixed(6)})">
    ${logo()}
  </g>
</svg>`;
}

function splashSvg(w, h) {
  const logoPx = Math.round(Math.min(w, h) * 0.28);
  const scale = logoPx / 64;
  const x = (w - logoPx) / 2;
  const y = Math.round(h * 0.34);
  const title = Math.round(w * 0.052);
  const sub = Math.round(w * 0.03);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${PAL.deep}"/>
  <g transform="translate(${x.toFixed(2)} ${y}) scale(${scale.toFixed(5)})">${logo()}</g>
  <text x="${w / 2}" y="${y + logoPx + Math.round(h * 0.07)}" text-anchor="middle" fill="${PAL.sand}" font-family="Liberation Sans" font-weight="700" font-size="${title}">BRASA &amp; MERGULHO</text>
  <text x="${w / 2}" y="${y + logoPx + Math.round(h * 0.07) + sub + 12}" text-anchor="middle" fill="${PAL.aqua}" font-family="Liberation Sans" font-size="${sub}">Piscina · churrasco · bebidas</text>
</svg>`;
}

function png(svg, width) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: {
      fontFiles: ["/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"],
      loadSystemFonts: false,
      defaultFontFamily: "Liberation Sans",
    },
  });
  const rendered = resvg.render();
  if (rendered.width !== width) throw new Error(`Largura ${rendered.width} em vez de ${width}`);
  return rendered.asPng();
}

function write(rel, bytes) {
  const path = join(publicDir, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, bytes);
}

const anySizes = [16, 32, 48, 72, 96, 120, 128, 144, 152, 167, 180, 192, 256, 384, 512, 1024];
for (const size of anySizes) write(`icons/icon-${size}.png`, png(iconSvg(size, 0.86), size));
write("apple-touch-icon.png", png(iconSvg(180, 0.8), 180));
for (const size of [192, 512]) write(`icons/maskable-${size}.png`, png(iconSvg(size, 0.62), size));

write(
  "favicon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${logo()}</svg>\n`,
);

const splashes = [
  ["iphone-se.png", 750, 1334],
  ["iphone-x.png", 1125, 2436],
  ["iphone-11.png", 828, 1792],
  ["iphone-12.png", 1170, 2532],
  ["iphone-14-pro.png", 1179, 2556],
  ["iphone-plus.png", 1284, 2778],
  ["iphone-pro-max.png", 1290, 2796],
  ["iphone-16-pro.png", 1206, 2622],
  ["iphone-16-pro-max.png", 1320, 2868],
];
for (const [file, w, h] of splashes) write(`splash/${file}`, png(splashSvg(w, h), w));

const manifestIcons = [
  ...[72, 96, 128, 144, 152, 180, 192, 256, 384, 512, 1024].map((size) => ({
    src: `icons/icon-${size}.png`,
    sizes: `${size}x${size}`,
    type: "image/png",
    purpose: "any",
  })),
  ...[192, 512].map((size) => ({
    src: `icons/maskable-${size}.png`,
    sizes: `${size}x${size}`,
    type: "image/png",
    purpose: "maskable",
  })),
];

const manifest = {
  id: "./",
  name: "Brasa & Mergulho",
  short_name: "Brasa & Mergulho",
  description: "Calculadora de festa com piscina, churrasco e bebidas. Custos, quantidades e orçamento para o WhatsApp.",
  lang: "pt-BR",
  dir: "ltr",
  start_url: "./index.html",
  scope: "./",
  display: "standalone",
  display_override: ["standalone", "minimal-ui"],
  background_color: "#074A52",
  theme_color: "#074A52",
  categories: ["business", "lifestyle"],
  prefer_related_applications: false,
  icons: manifestIcons,
};

write("manifest.json", Buffer.from(JSON.stringify(manifest, null, 2) + "\n"));
console.log("Ícones e manifest.json gerados em public/");

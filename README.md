# Brasa & Mergulho

Calculadora de festa (casa com piscina, churrasco e bebidas) para o Renan montar quantidades, custos e o orçamento do WhatsApp. É um site estático instalável no Android e no iPhone. Tudo fica no aparelho: evento, preços editados, premissas e eventos salvos.

## Requisitos

Node.js 20 ou mais novo.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Testes

```bash
npm test
```

A festa de referência (30 adultos, 8 crianças, 24 adultos que bebem, 6 horas, aluguel R$ 1.800, margem 30% e premissas padrão) fecha em cerca de 16,1 kg de carne, 182 latas de cerveja, 17 kg de carvão, custo R$ 1.870,30 / R$ 2.299,71 / R$ 2.868,25 e preço ao cliente R$ 4.240 / R$ 4.790 / R$ 5.530.

## Build

```bash
npm run icons   # só se mudar o logo
npm run build
```

A pasta para publicar é `dist/`. É um site estático: GitHub Pages, Netlify, Cloudflare Pages ou qualquer hospedagem de arquivos. Os caminhos são relativos, então o mesmo build funciona na raiz do domínio ou numa subpasta (por exemplo `https://usuario.github.io/brasa-mergulho/`).

Não abra o `index.html` direto do disco. O service worker precisa de `http` ou `https`. Um jeito local:

```bash
npm run preview
```

## Instalar no celular

- **Android (Chrome):** abra o site e toque em **Instalar app**. Se o Chrome ainda não mostrar a instalação, use o menu ⋮ → **Instalar app** ou **Adicionar à tela inicial**. O manifest traz ícones maskable de 192 e 512 px.
- **iPhone (Safari):** Compartilhar → **Adicionar à Tela de Início**. O app também explica isso na tela **Como instalar**.

Depois da primeira abertura online, o service worker guarda a página e o app abre sem internet.

## APK Android (sideload)

O projeto Capacitor em `android/` empacota o mesmo `dist/`. O APK de depuração já está em:

`releases/brasa-mergulho-debug.apk`

Ele é assinado com a chave de debug do Android (`CN=Android Debug`), o bastante para instalar fora da Play Store. No celular, permita apps de fontes desconhecidas e abra o arquivo. O nome do pacote é `br.com.brasa.mergulho`. Os arquivos do site ficam dentro do APK (`assets/public`), então a calculadora abre sem rede.

Para gerar de novo, com o Android SDK e `ANDROID_HOME` apontando para ele:

```bash
npm run apk
```

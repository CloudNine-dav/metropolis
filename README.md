# METROPOLIS

Site em português que apresenta cinco lugares reais pela moda, arquitetura e cultura de cada um. Tem seis seções: abertura (Tóquio), Morar no alto (México), Arquitetura (Londres), Moda de rua (Tóquio e Londres), Cultura (Valência e Austin) e Música ao vivo em Austin.

## Abrir

**Com dois cliques:** abra `index.html`, na raiz ou em `dist/`.
- O `index.html` da raiz redireciona sozinho para `dist/index.html`.
- Esse arquivo já traz embutidos o JavaScript, o CSS e a fonte. Os vídeos e as imagens ficam nas pastas ao lado dele.

**Para editar:**

```bash
npm install
npm run dev       # servidor de desenvolvimento, com recarga automática
npm run build     # gera dist/ de novo depois das mudanças
npm run preview   # serve dist/ em http://localhost:4173
```

O `index.html` da raiz é a fonte que o Vite lê. Aberto direto do disco (`file://`), ele não carregaria sozinho, porque o navegador bloqueia scripts de módulo nesse endereço. Por isso redireciona para o build.

O build usa caminhos relativos. A pasta `dist/` inteira funciona em qualquer hospedagem e subpasta (por exemplo, GitHub Pages).

## Vídeos

Os arquivos prontos ficam em `public/videos/`:
- **Desktop:** `nome.mp4`.
- **Celular ou conexão lenta:** `nome-m.mp4`.
- **Pôsteres:** em `public/videos/posters/`.

O manifesto `scripts/media.manifest.mjs` lista cada clipe, o trecho usado, o recorte e as larguras.

```bash
npm run videos:fetch   # baixa os originais do Mixkit (1080p; o de Austin em 4K) para assets-src/videos
npm run videos         # trata, recorta e codifica tudo de novo
npm run videos hero night   # só os clipes citados
```

O ffmpeg vem do pacote `ffmpeg-static`, então não é preciso instalar nada no sistema.

Cada clipe mantém a taxa de quadros original (24, 25 ou 30 fps). Só fontes acima de 30 fps são reduzidas, porque converter 24 fps em 30 duplica quadros e faz a imagem engasgar.

## Como os vídeos se comportam

- **Hero:** é o único vídeo carregado de início.
  - É a Ponte Rainbow, em Tóquio, gravada em 1080p nativo e codificada sem ampliação, com taxa alta (até 7 Mbps).
  - Telas até 900 px recebem a versão 720p (`hero-m.mp4`). A escolha é feita pelo atributo `media` das tags `<source>`.
- **Demais vídeos:** cada um só é baixado quando chega a cerca de uma tela e meia de distância.
- **Reprodução:** cada vídeo só toca enquanto aparece na tela. Pausa ao sair dela ou quando a aba fica oculta.
- **Telas até 900 px e conexões lentas (Save-Data, 2G/3G):** recebem as versões `-m` dos demais vídeos.
- **Falha no carregamento:** se um vídeo falhar, o pôster continua no quadro.
- **Botão "Pausar vídeos" no topo:** pausa todos os vídeos e também atende à exigência de controle de pausa da WCAG.
- **`prefers-reduced-motion`:**
  - os vídeos começam pausados;
  - não há rolagem suave nem animações de rolagem;
  - a seção Moda de rua vira uma lista vertical.

## Estrutura

```
index.html
src/main.js              Lenis, ordem de inicialização, limpeza no hot reload
src/modules/media.js     carregamento e reprodução dos vídeos
src/modules/motion.js    GSAP: todas as animações, dentro de um gsap.matchMedia()
src/modules/chrome.js    botão de movimento, menu mobile, navegação, relógio
src/modules/fit.js       ajusta o wordmark para ocupar a largura exata
src/styles/main.css
scripts/                 manifesto e pipeline de mídia
```

Créditos e licenças: [CREDITS.md](CREDITS.md).

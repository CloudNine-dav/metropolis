# Metropolis

Metropolis é um site sobre a cidade grande contada por lugares reais: Tóquio, Londres, Valência, Austin e um distrito de torres no México. Cada seção mostra vídeos desses lugares e conta fatos concretos sobre eles: como as pessoas moram, que prédios marcaram a cidade, onde nasceu a moda de rua, o que virou parque público e onde se ouve música ao vivo.

**Ver o site:** https://cloudnine-dav.github.io/metropolis/

## O que tem no site

| Seção | Lugar | Sobre o quê |
|---|---|---|
| Abertura | Tóquio | A Ponte Rainbow, na baía de Tóquio, à noite. |
| Morar no alto | México | Bairros como Santa Fe e Puerta de Hierro, que juntam torres de apartamentos, escritórios e shoppings, e o salto no número de cidades com mais de 10 milhões de habitantes desde 1950. |
| Arquitetura | Londres | A City, o centro financeiro de 2,9 km² que cresce para cima, e o 30 St Mary Axe (o Gherkin), de Norman Foster. |
| Moda de rua | Tóquio e Londres | Harajuku e a revista FRUiTS, o shopping 109 em Shibuya, os ternos sob medida da Savile Row e os mods da Carnaby Street. |
| Cultura | Valência e Austin | O rio Turia, desviado depois da enchente de 1957, cujo leito virou um parque de 9 km, e a Cidade das Artes e das Ciências, de Santiago Calatrava. |
| Música ao vivo | Austin | A cidade que se apresenta como capital mundial da música ao vivo e o festival SXSW, que ocupa o centro todo mês de março. |

## Como o site se comporta

- **Rolagem:** a rolagem é suave e as animações acompanham o movimento da página. No computador, a seção Moda de rua anda na horizontal enquanto você rola para baixo.
- **Vídeos:** cada vídeo só é baixado quando está perto de aparecer e só toca enquanto está na tela. Celulares e conexões lentas recebem versões menores.
- **Pausa:** o botão "Pausar vídeos", no topo, para todos de uma vez.
- **Menos movimento:** quem ativa "reduzir movimento" no sistema vê os vídeos pausados, sem rolagem suave nem animações, e a seção Moda de rua vira uma lista vertical.
- **Telas:** o layout se adapta do celular (360 px) a monitores largos.

## Feito com

- [Vite](https://vite.dev) para o build.
- [GSAP](https://gsap.com), com ScrollTrigger e SplitText, para as animações.
- [Lenis](https://lenis.darkroom.engineering) para a rolagem suave.
- Tipografia [Archivo](https://fonts.google.com/specimen/Archivo), variável em peso e largura.
- Vídeos do [Mixkit](https://mixkit.co), recortados e recodificados com ffmpeg.

## Rodar no seu computador

É preciso ter o Node.js 20.19 ou mais recente (ou 22.12+).

```bash
npm install
npm run dev       # servidor de desenvolvimento, com recarga automática
npm run build     # gera o site final em dist/
npm run preview   # serve dist/ em http://localhost:4173
```

Depois do build, `dist/index.html` também abre com dois cliques, sem servidor: o JavaScript, o CSS e a fonte vão embutidos no arquivo.

## Publicação

Cada push na branch `main` roda o workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que gera o site e publica a pasta `dist/` no GitHub Pages. Num repositório novo, ative uma vez em **Settings > Pages > Source: GitHub Actions**.

## Vídeos

Os vídeos prontos ficam em `public/videos/`: `nome.mp4` para o computador, `nome-m.mp4` para o celular e os pôsteres em `posters/`. O arquivo `scripts/media.manifest.mjs` define o trecho, o recorte e as larguras de cada clipe.

Para gerar tudo de novo a partir dos originais:

```bash
npm run videos:fetch        # baixa os originais do Mixkit para assets-src/videos
npm run videos              # trata, recorta e codifica todos os clipes
npm run videos hero night   # só os clipes citados
```

O ffmpeg vem do pacote `ffmpeg-static`, então não é preciso instalar nada no sistema.

## Estrutura

```
index.html
src/main.js              inicialização e rolagem suave
src/modules/media.js     carregamento e reprodução dos vídeos
src/modules/motion.js    animações de rolagem
src/modules/chrome.js    botão de pausa, menu do celular e navegação
src/modules/fit.js       ajusta o nome do rodapé à largura da tela
src/styles/main.css
scripts/                 manifesto e tratamento dos vídeos
```

## Créditos

Feito por [CloudNine](https://github.com/CloudNine-dav), da [Nuvrix Group](https://github.com/Nuvrix-Group).

Vídeos do Mixkit, sob a Mixkit Stock Video Free License. Tipografia Archivo, da Omnibus-Type, sob a SIL Open Font License. A lista de cada vídeo, com o lugar e a seção onde aparece, está em [CREDITS.md](CREDITS.md).

# Créditos

## Vídeos

Todos os clipes vêm do [Mixkit](https://mixkit.co) e usam a **Mixkit Stock Video Free License** ([mixkit.co/license](https://mixkit.co/license/#videoFree)). A licença de cada um foi conferida na página do próprio clipe.

Ficaram de fora seis candidatos publicados sob a "Mixkit Restricted License": 30196, 30386, 25890, 33956, 28687 e 20059.

O vídeo de abertura fornecido pelo dono do projeto (`Metropolis_traffic_at_night_588f16ac.mp4`) deixou de ser usado. A pedido do dono, ele foi trocado por um clipe gravado em 1080p nativo. O arquivo original continua fora do projeto, intacto.

O script `scripts/optimize-videos.mjs` fez o seguinte em cada clipe:
- cortou o trecho usado e reduziu a cor (paleta concreto e grafite);
- recortou o enquadramento de cada seção;
- manteve a taxa de quadros original;
- gerou uma versão para desktop e outra mais leve para celular (`-m`), além do pôster em WebP.

As fotos da galeria (`public/images/still-*`) são quadros dos mesmos clipes.

| Arquivo | Lugar | Onde aparece | Fonte |
| --- | --- | --- | --- |
| `hero` | Ponte Rainbow, Tóquio | Abertura | https://mixkit.co/free-stock-video/city-of-tokyo-at-night-4383/ |
| `landscape-aerial`, `still-twist` | Distrito de torres, México | Morar no alto; Cultura | https://mixkit.co/free-stock-video/aerial-view-above-the-skyscrapers-of-a-city-41539/ |
| `landscape-panorama` | Distrito de torres, México | Morar no alto | https://mixkit.co/free-stock-video/aerial-panorama-over-the-buildings-of-a-big-city-41541/ |
| `vertical-monolith` | Não identificado | Arquitetura | https://mixkit.co/free-stock-video/huge-building-covered-by-windows-shot-from-below-40680/ |
| `vertical-canopy` | Não identificado | Arquitetura | https://mixkit.co/free-stock-video/elegant-building-in-the-city-in-a-shot-from-below-40690/ |
| `vertical-lattice` | 30 St Mary Axe (Gherkin), Londres | Arquitetura | https://mixkit.co/free-stock-video/corporate-and-business-buildings-in-the-city-4170/ |
| `movement-columns`, `still-diagrid` | City de Londres | Moda de rua; Cultura | https://mixkit.co/free-stock-video/people-walking-in-front-of-a-building-4169/ |
| `movement-subway` | Metrô de Tóquio | Moda de rua | https://mixkit.co/free-stock-video/people-in-the-subway-hall-in-tokyo-4454/ |
| `movement-crossing` | Não identificado | Moda de rua | https://mixkit.co/free-stock-video/person-walking-on-crosswalk-98/ |
| `movement-shibuya` | Cruzamento de Shibuya, Tóquio | Moda de rua | https://mixkit.co/free-stock-video/crowds-of-people-cross-a-street-junction-4401/ |
| `perspective-valencia` | Cidade das Artes e das Ciências, Valência | Cultura | https://mixkit.co/free-stock-video/city-of-arts-and-sciences-in-valencia-4400/ |
| `perspective-dusk` | Não identificado | Cultura | https://mixkit.co/free-stock-video/modern-buildings-at-dusk-4409/ |
| `still-corner` | Congress Avenue, Austin | Cultura | https://mixkit.co/free-stock-video/upward-view-from-a-corner-of-a-big-city-40673/ |
| `still-night-towers` | Não identificado | Cultura | https://mixkit.co/free-stock-video/night-panorama-of-the-skyscrapers-of-a-big-city-40654/ |
| `night` | Centro de Austin (original em 4K) | Música ao vivo em Austin | https://mixkit.co/free-stock-video/aerial-view-of-the-glass-corporate-buildings-of-a-big-49845/ |

Na coluna "Lugar", só aparece o que se confirma pela própria imagem ou pelo título do clipe. Os outros ficam como "Não identificado", e o site não atribui lugar a eles.

### Fontes pesquisadas e não usadas

- **Pexels e Pixabay** recusaram o acesso automatizado (HTTP 403, proteção Cloudflare), então nenhum arquivo veio deles. Para usar clipes de lá, baixe pelo navegador e coloque em `assets-src/videos/`.
- **Coverr** respondeu, mas a busca devolveu apenas vídeos gerados por IA (`user-ai-generation-*`), que não combinam com a direção realista do projeto.

## Textos

Os textos citam fatos públicos sobre cada lugar:
- urbanização da América Latina e megacidades, segundo dados da ONU;
- 30 St Mary Axe, de Foster + Partners;
- Harajuku, a revista FRUiTS e o Shibuya 109;
- Savile Row e Carnaby Street;
- o Jardim do Turia e a Cidade das Artes e das Ciências;
- o título de "Live Music Capital of the World" de Austin e o festival SXSW.

## Tipografia

[Archivo](https://github.com/Omnibus-Type/Archivo), da Omnibus-Type, sob a SIL Open Font License 1.1. Hospedada no próprio projeto via `@fontsource-variable/archivo`, com os eixos de largura (62–125) e peso.

## Bibliotecas

- [GSAP](https://gsap.com) com ScrollTrigger e SplitText (licença padrão do GSAP, gratuita para este uso).
- [Lenis](https://github.com/darkroomengineering/lenis) (MIT).
- [Vite](https://vite.dev) (MIT).
- [ffmpeg-static](https://github.com/eugeneware/ffmpeg-static) (GPL-3.0, o binário do FFmpeg) e [sharp](https://sharp.pixelplumbing.com) (Apache-2.0), usados só na preparação dos vídeos e imagens.

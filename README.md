# EditZap

Landing page estática em português, sem dependências de build.

## Prévia local

Sirva esta pasta com Live Server ou outro servidor estático e abra o arquivo `index.html`.

## Organização

- `assets/css/` contém a base visual, os componentes e as utilidades usadas na página.
- `assets/js/site.js` controla os vídeos, filtros, slides e animações.
- `assets/images/` contém imagens WebP com tamanhos adequados aos componentes.
- `assets/video/` contém a VSL e os clipes demonstrativos.
- `assets/fonts/` contém a fonte local e sua licença.

## GitHub Pages

Publique a raiz da branch `main`. O arquivo `.nojekyll` mantém a publicação estática. A URL canônica da landing aponta para a produção na Vercel.

## Busca e indexação

A página permite indexação do texto e inclui título, descrição e dados estruturados sobre a EditZap. O `robots.txt` permite o acesso de rastreadores de busca e anuncia o sitemap.

A diretiva `noimageindex` protege as imagens incorporadas à landing. Na Vercel, o `vercel.json` também aplica `X-Robots-Tag: noindex` às URLs em `/assets/images/`. O cabeçalho por arquivo depende dessa configuração na hospedagem.

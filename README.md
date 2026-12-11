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

## Adicionar vídeos

Com o FFmpeg disponível no PATH, execute o comando na raiz do projeto. Use `-FfmpegPath` para informar outro caminho do executável.

```powershell
.\scripts\optimize-videos.ps1 -InputPath '.\video-novo.mp4' -OutputDirectory '.\assets\video'
```

O script cria um MP4 completo com áudio, se houver, e uma prévia muda de até cinco segundos em `assets/video/previews/`. Use o MP4 completo no atributo `data-video` do card e a prévia em `data-preview-src` no vídeo do card. Na galeria em movimento, use a prévia em `data-video-src`. Para um vídeo sem prévia, como o da abertura, adicione `-Mode Full`. Use um nome novo ou gere os arquivos em uma pasta separada para revisar versões, pois o script protege os arquivos existentes.

## GitHub Pages

Publique a raiz da branch `main`. O arquivo `.nojekyll` mantém a publicação estática. A URL canônica da landing aponta para a produção na Vercel.

## Busca e indexação

A página permite indexação do texto e inclui título, descrição e dados estruturados sobre a EditZap. O `robots.txt` permite o acesso de rastreadores de busca e anuncia o sitemap.

O `sitemap.xml` lista a URL canônica. Atualize `lastmod` e `dateModified` nos dados estruturados após alterações relevantes no conteúdo da landing.

A diretiva `noimageindex` protege as imagens incorporadas à landing. Na Vercel, o `vercel.json` também aplica `X-Robots-Tag: noindex` às URLs em `/assets/images/`. O cabeçalho por arquivo depende dessa configuração na hospedagem.

# EditZap — landing page

Site estático em HTML, CSS e JavaScript.

## Prévia local

Abra `index.html` no navegador ou sirva a pasta com um servidor local, como o Live Server.

## GitHub Pages

1. Crie um repositório dedicado à landing page.
2. Envie o **conteúdo** desta pasta para a raiz do repositório, incluindo `index.html`, `assets/` e `.nojekyll`. Os templates e o aplicativo Laravel não precisam ser enviados.
3. No GitHub, abra **Settings → Pages**, escolha **Deploy from a branch** e selecione **main** e **/ (root)**.
4. Aguarde o endereço da publicação aparecer na tela de Pages.

Imagens, clipes, fontes, CSS e JavaScript são servidos da própria pasta da landing. Os links de checkout e redes sociais levam a destinos externos quando clicados.

O HTML está com a diretiva noindex, nofollow, noimageindex e tem um índice das mídias em JSON-LD. A diretiva pede a desindexação da página e das imagens nela incorporadas. O GitHub Pages público continua permitindo o acesso direto ao site e aos arquivos.

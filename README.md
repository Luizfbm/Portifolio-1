# Luiz Filipe Miranda - Portfolio

Meu portfólio: https://portfolio.luizfbm.win (em inglês em `/en`).

A home é uma cena em WebGL: um "hello world" em 3D, a experiência com números reais, os projetos girando num tambor e, no fim, uma chuva de adesivos com o que eu gosto. Tem também o Fixa (o produto que estou construindo para lançar), cinco cases com prints, arquitetura e código, e o CV para baixar.

## Stack

- Vite e TypeScript
- three.js e Lenis na home, sem React (`src/home`)
- React 19, React Router e Motion nas páginas de dentro (cases, Fixa e Toolbox)
- Cloudflare Workers servindo o `dist/` como assets estáticos

## Rodando

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # gera dist/, com um HTML por rota para os previews de link
npm run deploy     # build + wrangler deploy, à mão (o normal é o deploy automático)
```

## Deploy

O GitHub Actions (`.github/workflows/ci.yml`) roda o build em todo PR e em todo push na `main`. Na `main`, com o build verde, ele publica o `dist/` no Worker `portifolio` com o Wrangler. Precisa do secret `CLOUDFLARE_API_TOKEN` (token da Cloudflare com o modelo "Edit Cloudflare Workers") e da variável `CLOUDFLARE_ACCOUNT_ID` no repositório. O `public/_redirects` manda os endereços antigos (`/cases/fixa`) para os novos com 301.

Quem abre o site bem no meio de uma publicação pode receber um arquivo que ainda não chegou. O script no `index.html` percebe isso e recarrega a página sozinho, no máximo seis vezes seguidas, por pouco mais de um minuto.

## Onde mexer

- `src/main.tsx`: decide se a visita é da home (`src/home`) ou do app em React (`src/interno.tsx`)
- `src/home/home.js`: a página e a cena; `cores.js` tem a paleta, `textos.js` o que é só da home, `chuva.js` os adesivos
- `public/assets/home/`: as letras 3D, o retrato e os adesivos
- `src/data/site.ts`: hero, experiência, stack e formação, em português e inglês
- `src/data/cases.ts`: os cases (texto em português, código, prints, diagramas)
- `src/data/cases.en.ts`: o texto dos cases em inglês
- `src/data/product.ts`: o Fixa na home e em `/fixa`; o campo `ACESSO` troca "Quero testar" por "Criar conta" quando o cadastro abrir
- `src/data/ui.ts`: textos de interface nos dois idiomas
- `src/styles/`: as páginas de dentro; `tokens.css` tem as cores (as mesmas da home) e `case.css` a luz de cada projeto
- `public/assets/cases/`: prints dos projetos rodando local com dados de exemplo
- `public/assets/arquitetura/`: diagramas das arquiteturas, em pt e en, largos e de celular. Não edite à mão: mude `scripts/arquitetura/projetos.py` e rode `gerar.py`
- `public/og/`: imagens de preview (1200×630) do site e de cada case
- `public/cv/`: currículos em PDF, vindos do repositório Resume

O `vite.config.ts` gera `dist/en.html`, `dist/cases/*.html` e `dist/en/cases/*.html` com título, descrição e imagem de cada rota, além de `sitemap.xml` e `robots.txt`.

## Créditos

- Letras 3D e assinatura: fonte WindSong (SIL Open Font License)
- Ícones do contato: Remix Icon
- Ícones dos diagramas: SVG Logos, Simple Icons, Devicon e Remix Icon, pelo Iconify. As marcas são dos seus donos
- Menu, botões, datas e tecnologias: fonte Departure Mono (SIL OFL)
- Letreiro VIX: fonte Modak; `</>`: Pixelify Sans (as duas SIL OFL)
- Black Sabbath, Pink Floyd, Monster e Macintosh são marcas e obras dos seus donos; os adesivos são só homenagem

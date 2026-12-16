# Raízes — origem da família

Aplicativo web de genealogia focado em descobrir a origem da família e possíveis cidadanias por descendência.

- **Página de vendas:** `index.html`
- **Aplicativo:** `app/` (abre em `app/index.html`)
- **Funciona sem IA e sem servidor.** Os dados ficam no navegador de cada pessoa.

## O que o app faz

| Função | Como funciona |
|---|---|
| Pesquisa automática | Busca na API pública do [WikiTree](https://github.com/wikitree/wikitree-api) (`searchPerson` + `getAncestors`), compara nome, ano e lugar e importa a ascendência. Correspondências duvidosas ficam para a pessoa escolher. |
| Leitura de documentos | PDF com texto: lido direto (pdf.js). Foto ou PDF escaneado: OCR no aparelho (Tesseract.js, português/italiano/espanhol). Os campos são extraídos por regras e a pessoa confere antes de adicionar. |
| Triagem de cidadania | `app/rules.js` — regras fixas por país (Itália, Portugal, Espanha, Alemanha, Polônia, Japão, Líbano), revisadas em dez/2026. |
| Próximos passos e links de busca | `app/kb.js` — arquivos por país e links prontos (FamilySearch, Antenati, WikiTree, Find a Grave, Geni, Geneteka). |
| Mapa e linha do tempo | d3 + world-atlas (carregados do jsDelivr). |
| Relatório PDF | Impressão do navegador (“Salvar como PDF”). |
| Backup | Download/restauração de JSON; importação e exportação GEDCOM. |
| Offline | PWA (`manifest.webmanifest`, `sw.js`). |
| Com IA (opcional) | Quando aberto dentro do claude.ai, usa o Claude para ler documentos, pesquisar na web e aprofundar a análise de cidadania. |

## Rodar localmente

```sh
python3 -m http.server 8000
# abra http://localhost:8000
```

## Publicar

O site é estático. No GitHub: **Settings → Pages → Deploy from a branch → `main` / root**. O endereço fica `https://<usuario>.github.io/painel-raizes/`.

## Manter as regras de cidadania

Leis mudam. Ao revisar, atualize `RULES_VERSION` e a regra do país em `app/rules.js`, e a menção no `index.html`.

Veja `LANCAMENTO.md` para o que falta antes de vender.

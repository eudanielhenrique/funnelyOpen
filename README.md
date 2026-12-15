<div align="center">

# Funnely

**Desenhe o funil de marketing junto com o cliente, ao vivo, numa call.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/eudanielhenrique/funnelyOpen/actions/workflows/ci.yml/badge.svg)](https://github.com/eudanielhenrique/funnelyOpen/actions/workflows/ci.yml)

![Funnely — canvas de planejamento de funil](docs/screenshot.png)

</div>

## O que é

Funnely é um canvas visual pra mapear o fluxo de um funil — tráfego →
página → conversão — igual à camada **Map** do [Funnelytics](https://funnelytics.io),
só que open source e local-first: sem login, sem backend, sem plano pago.

Feito pra abrir na tela durante uma call e montar o funil junto com o
cliente, arrastando etapas.

## Funcionalidades

- **Canvas** com pan/zoom/minimapa ([React Flow](https://reactflow.dev)) — arraste uma etapa da
  paleta, ou clique pra soltar no centro; conecte puxando de uma borda até
  outra.
- **Paleta com 5 abas** (as 3 primeiras fiéis à do Funnelytics):
  - **Sources** — 70+ fontes de tráfego (Facebook, Google, TikTok, CRMs,
    mensageria, offline...), com logo de marca real quando existe.
  - **Pages** — 15 miniaturas de página (landing, checkout, upsell, obrigado...).
  - **Actions** — 22 eventos de conversão (compra, formulário, clique...).
  - **IA** — 57 itens pra desenhar o fluxo de IA junto do funil: LLMs (OpenAI,
    Claude, Gemini...), blocos de IA (agente, prompt, RAG, memória...),
    automação (n8n, Make, Zapier, webhook...), bancos de dados (Supabase,
    PostgreSQL, Redis...), pesquisa e dados (Firecrawl, Exa, Apify, Tavily,
    Google Trends, Search Console, Analytics, Meu Negócio, Biblioteca de
    anúncios da Meta) e produção e gestão (Canva, Figma, CapCut, ClickUp).
  - **Social** — 77 formatos de rede social, um grupo por rede: Instagram
    (Feed, Carrossel, Reels, Stories, Live, Direct...), Facebook, WhatsApp,
    TikTok, YouTube, LinkedIn, X, Threads, Pinterest, Kwai, Snapchat,
    Telegram, Discord, Reddit, Twitch, Bluesky e um grupo Blog (blog, post,
    newsletter, WordPress, Medium, Substack).
- **Seleção múltipla** — Shift+clique soma/tira etapas, Shift+arrastar no
  fundo seleciona várias; o painel da direita alinha (esquerda, centro,
  direita, topo, meio, base) e organiza em linha ou em coluna com espaço igual.
- **Recolher ramos** como no MindMeister — o botão − à direita de uma etapa
  esconde tudo que sai dela (vira +N); clicar de novo reabre.
- **Organizar** — organizador em árvore: cada ramo fica junto e centrado na
  etapa de onde sai.
- **Áreas e notas** — o botão **Área** cria um retângulo de fundo com título
  e cor (6 opções) pra agrupar etapas, tipo "Pesquisa" ou "Produção". Arrastar
  pelo título leva junto o que está dentro; as bordas redimensionam. O botão
  **Nota** cria um texto solto pra explicar um trecho. Os dois se editam no
  painel da direita e não têm seta. Organizar, recolher e alinhar só mexem
  nas etapas (com área no funil, recolher um ramo não reorganiza nada).
- **Múltiplos funis** por sessão — criar, duplicar, renomear, excluir.
- **Export/import** — `.json` (leva o funil pra outra máquina) e `.png`
  (manda pro cliente). O `.json` sai na versão 2 (com áreas e notas); arquivos
  da versão 1 continuam abrindo.
- **Tema claro/escuro/sistema**, persistido.
- **Modo foco** — esconde a paleta e o painel da direita (botões na barra ou tecla `\`)
  e **tela cheia** de verdade só com o funil centralizado (botão, tecla `F`; Esc sai).
- **Pastas (projetos)** na tela inicial, com subpastas — arrasta o funil até a pasta ou usa "Mover para"; excluir a pasta apaga os funis de dentro
- **Imagens nas notas** — cola (Ctrl+V) ou arrasta um print pro canvas e ele vira nota com a imagem; a IA envia pelo MCP (`create_image_upload` + `add_image_note`). Só no site publicado; o link da imagem é público (quem tem o link vê)
- **Imagem dentro da etapa** — a página mostra o print dentro do mockup de navegador (ou o site ao vivo, marcando "Mostrar a página ao vivo"); as outras etapas viram cartão com a imagem em cima. Selecione a etapa e cole um print (Ctrl+V) ou use "Enviar imagem" no painel; pelo MCP, `image` e `live` em `add_node`/`update_node`
- **Guias de alinhamento** — arrastando uma etapa, ela gruda no centro de outra (na altura da seta) e aparece uma linha tracejada; segurar Alt solta
- **Server MCP** (`npm run mcp`) — deixa um agente de IA criar e editar
  funil por conta própria, via uma pasta em disco compartilhada com o app
  (sincronizada no navegador via File System Access API).
- **Funis no servidor** (opcional, na Vercel) — os funis ficam guardados no
  site, atrás de senha, e uma LLM lê cada um em Markdown pelo link ou pelo
  MCP remoto. Botão **Copiar p/ LLM** no canvas copia o funil em Markdown.

Sem o servidor configurado, tudo roda no navegador. Sem conta, sem tracking.

## Rodando localmente

Requisito: Node ≥ 22.

```bash
git clone https://github.com/eudanielhenrique/funnelyOpen.git
cd funnelyOpen
npm install
npm run dev
```

Abre em `http://localhost:5173`.

```bash
npm run build      # build de produção em dist/
npm run test       # testes (vitest)
npm run lint        # eslint
npm run typecheck
npm run mcp         # server MCP (stdio) — ver "Automação via agente" abaixo
```

## Automação via agente (MCP)

O server em `mcp/server.ts` expõe ferramentas (`create_board`, `add_node`,
`connect_nodes`, `add_area`, `add_note`, `list_catalog_items`...) que deixam um agente de IA montar
funil sozinho. Ele lê/escreve boards como `.json` em `~/.funnely/boards/` —
o mesmo formato que o botão **Exportar** do app gera.

Pra ver o funil que o agente criou aparecer no app automaticamente, clique
em **Conectar agente** na toolbar e escolha essa pasta (só Chrome/Edge —
File System Access API). Sem isso, o board fica só no arquivo — dá pra
importar manualmente com o botão **Importar**.

Registrar o server num cliente MCP (Claude Code, etc.): aponte pro comando
`node mcp/server.ts` com o diretório de trabalho na raiz deste repo.

## Funis no servidor e leitura por LLM

No deploy da Vercel, com um Blob store ligado ao projeto e estas variáveis
de ambiente:

| Variável | Pra quê |
|---|---|
| `BASIC_AUTH_PASSWORD` | senha do site (o navegador pede uma vez) |
| `BASIC_AUTH_USER` | usuário da senha, opcional (padrão `kolden`) |
| `FUNNELY_API_KEY` | chave das LLMs e agentes, mandada como `Authorization: Bearer` |
| `BLOB_READ_WRITE_TOKEN` | criada sozinha ao ligar o Blob store ao projeto |

Com isso o app salva cada funil no servidor (status no topo da tela) e:

```bash
# Lista os funis, com o link de cada um
curl -H "Authorization: Bearer $FUNNELY_API_KEY" https://funnel.kolden.app.br/api/boards

# Um funil em Markdown, pronto pra uma LLM entender o fluxo
curl -H "Authorization: Bearer $FUNNELY_API_KEY" "https://funnel.kolden.app.br/api/boards/<id>?format=md"

# MCP remoto (listar, ler, criar e editar funis) no Claude Code
claude mcp add --transport http funnely https://funnel.kolden.app.br/api/mcp \
  --header "Authorization: Bearer $FUNNELY_API_KEY"
```

## Stack

React 19 + TypeScript strict + Vite · [React Flow](https://reactflow.dev)
pro canvas · [Zustand](https://zustand-demo.pmnd.rs) pro estado ·
[Model Context Protocol](https://modelcontextprotocol.io) pro server de
automação. Sem o servidor, zero dependência de rede em runtime: até a fonte
(Sora) vem empacotada local, pra funcionar numa call com wifi ruim.

Detalhes de arquitetura e decisões em [`ARCHITECTURE.md`](ARCHITECTURE.md).

## Licença e créditos

[MIT](LICENSE). Identidade visual do [Bora Automatizar](https://boraautomatizar.com.br).

Os ícones de marca (Facebook, Google, Salesforce, etc.) na paleta
representam cada serviço como fonte de tráfego/integração — são marcas
registradas dos respectivos donos, usadas aqui só nesse sentido
identificador, sem afiliação.

# Funnely — Arquitetura

Ferramenta visual pra desenhar fluxo de funil (tráfego → landing → checkout →
upsell...) num canvas, pensada pra abrir numa call e montar o funil junto
com o cliente. Uso pessoal: sem login, sem backend, sem multi-tenant.

## Stack e por quê

| Camada | Escolha | Por quê |
|---|---|---|
| Build/dev | **Vite** | App é uma SPA client-only, sem SSR/rotas de servidor — Vite dá dev server instantâneo e build estático sem a complexidade de runtime do Next.js, que aqui seria peso morto. |
| UI | **React 19 + TypeScript strict** | Ecossistema com a melhor lib de canvas de nós/arestas (React Flow). Strict mode com `exactOptionalPropertyTypes` e `noUncheckedIndexedAccess` pega bug de estado indefinido antes do runtime. |
| Canvas | **@xyflow/react (React Flow) v12** | É a lib de referência pra canvas de nós conectados por aresta em React — pan/zoom, handles, minimap, seleção, tudo pronto e testado em produção por muita gente. Reimplementar isso a mão não se justifica. |
| Estado | **Zustand** | Store única (boards + seleção) sem boilerplate de Context/reducer. `persist` middleware grava em `localStorage` — não tem servidor pra guardar em outro lugar. |
| Estilo | **CSS puro com custom properties** | App pequeno (uma paleta de cores dark, poucos componentes). Tailwind adicionaria uma dependência de build sem ganho real aqui; tokens em `:root` dão controle exato de cor/espaçamento pro padrão editorial/dark. |
| Ícones | **lucide-react** + **@icons-pack/react-simple-icons** + 4 paths vendorizados | Lucide cobre os genéricos (page/action). Simple-icons cobre ~20 marcas reais (Facebook, Google...). LinkedIn/Salesforce/Slack/Amazon não existem em nenhuma lib de logo mantida (removidas por política de marca em algum momento) — path SVG copiado uma vez em `brandIcons.tsx`, zero dependência de runtime pra 4 ícones. |
| Export PNG | **html-to-image** | Serializa o canvas em imagem no client, sem precisar de servidor de renderização. |
| Testes | **Vitest** | Mesmo motor do Vite (config e transform compartilhados), zero config extra. |
| Automação | **MCP server em Node puro** (`@modelcontextprotocol/sdk`) | Deixa um agente criar/editar funil sem UI. Node 22 roda `.ts` nativo (type-stripping) — sem build step, sem `tsx` como dependência. |
| Sincronização app↔agente | **File System Access API** | O app e o server MCP apontam pra mesma pasta em disco; nenhum dos dois precisa de servidor HTTP novo. Só Chrome/Edge — Safari/Firefox continuam funcionando só com localStorage (a app detecta e esconde o botão). |

### O que NÃO tem, de propósito

- **Sem banco de dados nem contas.** O board vive no `localStorage` do
  navegador, se exporta/importa como `.json`, e opcionalmente sincroniza com
  uma pasta em disco (pro MCP local). No site publicado existe uma API
  pequena (ver "Funis no servidor" abaixo) que guarda cada funil como um
  arquivo no Vercel Blob, atrás de uma senha só. Continua sem multiusuário.
- **Sem Docker.** A parte de servidor são funções da Vercel em `api/`, sem
  processo próprio pra containerizar. Fora da Vercel o app roda como SPA
  estática (`dist/`) e segue funcionando só com o navegador. O server MCP
  local roda à parte (`npm run mcp`).
- **Sem forecast/analytics** (as outras duas camadas do Funnelytics). Fora
  de escopo — isso aqui é só a camada de planejamento visual.

### Funis no servidor

Pra um funil existir fora do navegador e uma LLM conseguir ler o fluxo:

- `api/boards` (GET lista, com lápides `{ id, deletedAt }`) e
  `api/boards/[id]` (GET JSON ou `?format=md`, PUT, DELETE). Cada funil é
  `funnely/boards/<id>.json` no Vercel Blob privado, no formato do
  "Exportar JSON". Apagar grava `funnely/deleted/<id>.json`.
- `api/mcp.ts`: MCP remoto (Streamable HTTP, sem sessão) com as mesmas
  ferramentas do MCP local, que moram em `shared/boardTools.ts`.
- `shared/boardMarkdown.ts`: o funil virado árvore indentada em Markdown.
  Usado pela API, pelos dois MCPs e pelo botão "Copiar p/ LLM".
- `middleware.ts`: Basic Auth no site inteiro (`BASIC_AUTH_USER`, padrão
  `admin`, e `BASIC_AUTH_PASSWORD`). Aceita também `Authorization: Bearer
  <FUNNELY_API_KEY>`, a chave das LLMs. Sem `BASIC_AUTH_PASSWORD` o site
  fica aberto como antes. Sem senha nem chave, a API responde 503 e o app
  mostra "Só neste navegador".
- `src/hooks/useCloudSync.ts`: o app consulta o servidor ao abrir, ao voltar
  pra aba (no máximo a cada 30s) e no clique do status; sobe o que mudou 5s
  depois da última edição. Não fica consultando em intervalo fixo porque
  cada `list`/`put` é operação paga no Blob.
- Regra de exclusão: funil só sai do navegador quando há lápide mais nova
  que a última edição local. Funil que só não aparece na lista é mandado de
  volta pro servidor. Regras puras e testadas em `src/lib/cloudSync.ts`.
- Pastas da tela inicial (projetos, com subpastas): cada funil guarda o
  `folderId`; a lista de pastas é um arquivo só, `funnely/folders.json`, em
  `api/folders` (GET; PUT junta com o salvo e devolve o resultado). Pasta
  apagada fica na lista com `deletedAt` (lápide) e, por id, vence a versão
  com `updatedAt` mais novo. Funil cuja pasta sumiu aparece na raiz, nunca
  escondido. Regras em `shared/boardFolders.ts`. O `list_boards` do MCP
  remoto e o `GET /api/boards` trazem a pasta de cada funil
  ("Cliente / Campanha"). Excluir uma pasta apaga os funis de dentro (cada
  um com sua lápide de funil).
- Os arquivos de `shared/` e `api/_lib/auth.ts` não têm import relativo: o
  Vite, o Node puro do MCP local e as funções da Vercel pedem extensões de
  import diferentes. O que eles precisam chega por parâmetro.

Se algum dia isso virar produto multi-usuário, essas peças entram: auth,
Postgres pros boards, RLS por usuário, Docker pro deploy. Não antes disso.

## Automação via MCP

`mcp/server.ts` expõe pro agente: `list_catalog_items`, `list_boards`,
`get_board`, `create_board`, `rename_board`, `delete_board`, `add_node`,
`connect_nodes`, `add_area`, `add_note`. Áreas e notas são nós com
`type: "area"`/`"note"` no mesmo `board.nodes` das etapas; `connect_nodes`
recusa ligar neles. Arquivo na versão 2; a 1 (só etapas) continua sendo lida. Ele lê/escreve boards como `.json` em `~/.funnely/boards/`
— o MESMO formato de arquivo que `Toolbar.tsx` exporta/importa.

O app web sincroniza com essa pasta via **File System Access API**
(`src/lib/folderSync.ts` + `src/hooks/useFolderSync.ts`): usuário clica
"Conectar agente" na toolbar, escolhe a pasta uma vez (o handle persiste no
IndexedDB pras próximas sessões), e a partir daí o app faz polling a cada 4s
pra pegar boards novos/alterados pelo agente, e escreve de volta qualquer
mudança feita no canvas. Sem pasta conectada, nada muda — localStorage
continua sendo a única fonte.

Rodar o server: `npm run mcp` (stdio). Registrar num cliente MCP (Claude
Code, etc.) apontando pro comando `node mcp/server.ts` com cwd nesse repo.

## Como rodar

```bash
npm install     # também configura o git hook de pre-commit
npm run dev     # http://localhost:5173
npm run build   # gera dist/
npm run test    # vitest
npm run lint    # eslint
npm run typecheck
npm run mcp     # server MCP (stdio) — pra um agente criar/editar funil
```

Sem `.env` — não tem nenhum segredo ou serviço externo configurável.

## Estrutura

```
src/
  types/funnel.ts        tipos de domínio (StepData, FunnelBoard, FunnelFile)
  store/funnelStore.ts    estado global (boards, nodes, edges, seleção) + persist
  components/
    HomeScreen.tsx        galeria de todos os funis — tela de entrada
    Toolbar.tsx           nome do board, undo/redo, export, tema, voltar pra Home
    Palette.tsx           5 abas (Sources/Pages/Actions/IA/Social), busca, grid por grupo
    Canvas.tsx            wrapper do React Flow (drop, connect, viewport, organizar)
    NodeInspector.tsx      painel de edição da etapa OU da conexão selecionada
    nodes/
      catalog.ts          catálogo completo: 73 sources + 15 pages + 22 actions + 44 itens de IA
      brandIcons.tsx       4 logos vendorizadas (sem lib de ícone dinâmica)
      ItemVisual.tsx       SourceBadge / PageThumb / ActionDiamond / AiTile (visual por categoria)
      StepNode.tsx        nó do canvas — despacha pra um dos 4 visuais acima
  lib/
    export.ts             download de PNG/JSON, leitura de JSON importado
    id.ts                 geração de id (crypto.randomUUID nativo)
    autoLayout.ts          organizador em árvore (botão "Organizar")
    collapse.ts            ramos recolhidos: quais etapas ficam escondidas
    folderSync.ts          browser (File System Access API) + desktop (Tauri fs) num só módulo
    handleDb.ts            persiste o handle da pasta escolhida no IndexedDB (só browser)
  hooks/
    useFolderSync.ts       liga folderSync.ts na store (polling, merge, escrita)
    useTheme.ts             tema claro/escuro/sistema, persistido
    useUndoRedo.ts          expõe o histórico do zundo (ver funnelStore.ts)
    useKeyboardShortcuts.ts Delete/Backspace, Cmd/Ctrl+D, Cmd/Ctrl+Z
mcp/
  server.ts                server MCP (tools: list/create/get board, add_node, connect_nodes, add_area, add_note)
  store.ts                 leitura/escrita dos arquivos ~/.funnely/boards/*.json
  catalogIds.ts             cópia derivada (id/label/group) do catálogo, pro Node puro
src-tauri/
  (Tauri 2 — app desktop, ver seção "Automação via MCP" abaixo. Config
  escrita, build ainda não verificado — ver MEMORY.md.)
```

Cada board é uma "página" independente (um funil), guardado em
`FunnelBoard` dentro do array `boards` da store. Trocar de funil é só
trocar `currentBoardId` — não remonta o React Flow do zero graças à
`key={board.id}` no componente.

## Decisões de segurança

Superfície de ataque real aqui é quase zero — client puro, sem rede, sem
dado de terceiro:

- Import de JSON valida o formato (`format === "funnely-board"`) antes de
  aceitar, e nunca usa `eval`/`Function` — é `JSON.parse` puro.
- Nenhuma dependência de rede em runtime (fontes, ícones, tudo empacotado
  no bundle). Um funil aberto numa call com wifi ruim continua funcionando.
- Zero dependência com histórico de CVE relevante nas versões pinadas
  (checado no init via `npm view` contra o registro no momento da escolha).
- File System Access API: o browser pede permissão explícita (picker
  nativo) pra pasta escolhida, escopada só a ela — não dá acesso ao resto
  do disco. O server MCP roda localmente com os mesmos privilégios do
  usuário que o invoca (sem sandboxing extra) — é uma ferramenta pra rodar
  na sua própria máquina, não pra expor a terceiros.

## Git hooks

`scripts/git-hooks/pre-commit` roda `typecheck` + `lint` antes de cada
commit. `postinstall` aponta `core.hooksPath` pra essa pasta — sem husky,
é um hook só, não justifica a dependência.

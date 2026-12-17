# MEMORY

## Estado atual (2026-12-04)

Funis no servidor: API em `api/` (Vercel Functions + Vercel Blob privado),
MCP remoto em `api/mcp.ts`, Basic Auth no site todo via `middleware.ts`.
As ferramentas MCP saíram de `mcp/server.ts` pra `shared/boardTools.ts` e
servem os dois MCPs. Markdown pra LLM em `shared/boardMarkdown.ts`, também
no botão "Copiar p/ LLM". App sincroniza via `useCloudSync` (status no topo).

Verificado: typecheck, lint, 46 testes, build, e o fluxo do app contra um
servidor simulado no navegador (baixar, subir, edição com espera de 5s,
lápide). **Não verificado ainda na Vercel**: funções com import `.js`
apontando pra `.ts`, Routing Middleware fora do Next e o MCP remoto. Precisa
de um deploy de preview com o Blob store e as variáveis.

Custo: cada consulta da lista lê todos os funis (um `get` por funil) e cada
salvamento é um `put`. Por isso não há consulta periódica.

## Estado atual (2026-09-16)

Home screen (galeria de funis, ordenada por mais recente) virou a tela de
entrada — substituiu o dropdown de troca de board na toolbar. Novo/Duplicar/
Excluir/Conectar agente/Importar moraram pra lá (são ação sobre a lista, não
sobre um funil aberto). Toolbar agora só tem: voltar pra Home, nome do
board, undo/redo, export JSON/PNG, tema.

Undo/redo (zundo) sobre o conteúdo dos boards — pan/zoom e troca de board
ficam fora do histórico de propósito (ver `setViewport` no store, usa
`temporal().pause()/resume()`). Atalhos: Delete/Backspace remove nó ou
conexão selecionada, Cmd/Ctrl+D duplica nó, Cmd/Ctrl+Z desfaz.

Conexão (edge) agora é selecionável (clique realça em azul) e removível —
Delete/Backspace ou botão "Remover conexão" no Inspector, que mostra um
mini-painel quando uma edge tá selecionada em vez de um nó.

Botão "Organizar" no canvas roda o organizador em árvore
(`src/lib/autoLayout.ts`, sem dagre): cada etapa fica centrada no próprio
ramo, filhos de um pai ficam juntos e a ordem entre irmãos segue a altura
atual. Etapa com dois pais fica no ramo do primeiro.

Ramos recolhíveis (`src/lib/collapse.ts`), estilo MindMeister: `data.collapsed`
no nó esconde o que só se alcança por ali; o botão +/− fica à direita da
etapa e já reorganiza o funil (Ctrl+Z desfaz). `branchCount`/`hiddenCount`
são injetados só na renderização pelo Canvas, nunca salvos.

Scaffold de app desktop via Tauri 2 em `src-tauri/` — **nunca compilou**.
Ficou bloqueado no meio do build por falta de espaço em disco na máquina
(ver gotcha abaixo). Config revisada (Cargo.toml, tauri.conf.json,
capabilities/default.json com fs scoped a `$HOME/.funnely/**`), e o
`src/lib/folderSync.ts` já tem o branch nativo (`isTauri()` do
`@tauri-apps/api/core`) pronto — mas zero garantia até alguém rodar
`npm run desktop:build` com disco livre de verdade.

## Estado atual (2026-09-13)

Init completo e funcional. Vite + React 19 + TypeScript strict + React Flow
+ Zustand. `npm run dev` sobe em `localhost:5173`, `npm run build` gera
`dist/` estático. Server MCP em `mcp/server.ts` (`npm run mcp`).

Paleta com 3 abas fiéis ao Funnelytics — Sources (72 fontes de tráfego reais,
logo de marca quando existe), Pages (15 miniaturas de página) e Actions (22
eventos de conversão em losango). Ver `[[CLAUDE]]` pro catálogo completo e
decisões de ícone.

Funciona de ponta a ponta, testado no browser via Playwright:
- Arrastar etapa da paleta pro canvas, ou clicar pra soltar no centro
- Conectar etapas puxando de uma borda até outra (seta com marcador)
- Selecionar etapa → editar nome/link/observações no Inspector → deletar
- Múltiplos boards (funis): criar, duplicar, trocar, excluir
- Export/import de board como `.json`, export do canvas como `.png`
- Autopersiste em `localStorage` (zustand `persist`)
- Seletor de tema claro/escuro/sistema na toolbar (`useTheme`), persiste
  escolha, aplica antes do primeiro paint (script inline no `index.html`,
  evita flash de tema errado)
- Conectar pasta em disco (File System Access API) pra sincronizar com o
  server MCP — testado ponta a ponta do lado do server (create_board →
  add_node ×2 → connect_nodes → get_board → list_boards → delete_board, tudo
  passou); o lado do picker de pasta no browser **não** foi testado via
  automação (é um diálogo nativo do SO, Playwright não consegue abrir/
  escolher pasta nele) — precisa de um clique humano pra validar essa ponta.

5 testes unitários em `funnelStore.test.ts` cobrem: adicionar nó (com
catálogo novo), conectar aresta, cascata de delete, round-trip de
export/import, fallback de item de catálogo desconhecido.

## Decisões e gotchas — ver `[[CLAUDE]]` pra lista cravada

- `tsc -b` sem `noEmit: true` esparrama `.js`/`.d.ts` dentro de `src/` e
  cria `vite.config.js` no root — corrigido, mas se algum tsconfig novo
  for adicionado ao projeto, lembrar de repetir a flag.
- Seleção de nó: usar sempre `useFunnelStore(s => s.selectedNodeId)`,
  nunca o `selected` do `NodeProps` do React Flow.
- `jsdom` mais recente (30.x) exige Node ≥22.22 — pinado em 29.1.1 pra
  bater com o Node instalado (22.19). Revisar se atualizar o Node.
- **Nunca** puxar `@edusites/icons` (ou lib de ícone parecida com resolução
  dinâmica via `import.meta.glob`) pro bundle do cliente sem checar o
  `npm run build` depois — jogou 2.4MB mortos num chunk `icones-*.js` (o
  fallback monolítico da lib, nunca baixado em runtime mas polui o dist).
  Ícones sem par em `@icons-pack/react-simple-icons` (LinkedIn, Salesforce,
  Slack, Amazon) foram vendorizados como path SVG puro em
  `src/components/nodes/brandIcons.tsx` — zero dependência de runtime.
- Disco da máquina fica apertado (228GB total, já vi de <1GB a 20GB livre
  na mesma sessão) — build do Tauri sozinho gastou 583MB de cache Rust e
  chegou a estourar (`rustc-LLVM ERROR: IO failure... No space left on
  device`), e o `node_modules` inteiro sumiu no meio da crise (precisou
  `rm -rf node_modules && npm install` de novo). Não é nada do projeto —
  algo no Mac come espaço que nem aparece no "Used" do volume (Time Machine
  local snapshot, outro volume). **Antes de compilar Tauri de novo,
  confirmar uns 3-5GB livres.**
- `mcp/catalogIds.ts` é gerado a partir de `src/components/nodes/catalog.ts`
  (só id/label/group/category, sem ícone) porque o server MCP roda em Node
  puro e catalog.ts importa PNG/componentes de ícone que não existem fora de
  um bundler. **Se mudar o catálogo da app, regenerar esse arquivo** (o
  regex usado está no histórico da sessão que criou isso — dá pra refazer
  fácil, é só extrair `{category,id,label,group}` de cada entrada).

## Próximos passos (não construídos ainda, YAGNI até pedir)

- Compilar o Tauri de verdade (macOS primeiro, já que é a única plataforma
  disponível aqui), trocar ícone placeholder, CI cross-platform
  (Windows/Linux — GitHub Actions matrix, `tauri-apps/tauri-action`)
- Templates de funil prontos — Daniel já mostrou referência do Funnelytics:
  aba "Strategy" (Lead Magnet, Survey, Webinar, Mini Class, Product Sales,
  Application Funnel) e aba "Performance" (Page/Journey/Source Analysis)
- Validar manualmente o fluxo "Conectar agente" (picker de pasta) num
  clique real no navegador — automação não cobre isso (no desktop Tauri
  isso deixa de ser um problema, conecta sozinho)

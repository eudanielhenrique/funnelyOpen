# Funnely — contexto do projeto

Ferramenta de canvas pra desenhar o fluxo de um funil de marketing junto
com o cliente numa call. Réplica fiel da camada "Map" do Funnelytics — as
3 abas (Sources/Pages/Actions) da paleta, mais uma aba IA (LLMs, automação,
bancos de dados) pra desenhar fluxos de IA junto do funil e uma aba Social
(formatos de cada rede, tipo Instagram Stories, mais Blog) — sem forecast nem analytics. Uso
pessoal, sem multi-usuário, com portas pra automação: um server MCP local
(`mcp/server.ts`) deixa um agente criar/editar funil via uma pasta em disco
compartilhada com o app, e no site publicado os funis ficam no servidor,
legíveis por LLM em Markdown e por um MCP remoto (`api/mcp.ts`).

Ver `ARCHITECTURE.md` pra stack e decisões. Ver `MEMORY.md` pra estado
atual do projeto.

## Glossário do domínio

- **Board** — um funil desenhado (um `FunnelBoard`). Dá pra ter vários,
  um por cliente/campanha.
- **Category** — uma das 5 abas da paleta: `source` (de onde vem o
  tráfego), `page` (uma página do funil), `action` (evento de conversão),
  `ai` (LLM, bloco de IA, automação ou banco de dados) ou `social` (formato
  de uma rede social, ex: Instagram Stories; ou blog).
- **Catalog item** — uma entrada do catálogo (`src/components/nodes/catalog.ts`),
  identificada por `category` + `id` (ex: `source`/`facebook-ad`). Cada
  categoria tem seu próprio visual: source = círculo com logo, page =
  miniatura de navegador, action = losango colorido, ai = quadrado arredondado, social = círculo da rede com selo do formato
  no canto. No `social`, `label` é o nome completo (vira o rótulo da etapa) e
  `tileLabel` é o nome curto mostrado na paleta, já sob o grupo da rede.
- **Step / etapa** — um nó no canvas (`StepNode`). Guarda `category` +
  `itemId` (aponta pro catálogo) + `label`/`notes`/`url` (editáveis, o
  `label` começa igual ao do catálogo mas pode mudar).
- **Edge / conexão** — a seta entre duas etapas, indica a ordem do fluxo.
- **Área / nota** — nós que não são etapa, no mesmo `board.nodes`
  (`type: "area"` ou `"note"`, ver `FunnelNode` em `types/funnel.ts`). Área
  é o retângulo de fundo com título e cor; nota é texto solto. Não têm seta,
  não entram no organizador, no recolher nem no alinhar (filtrar com
  `isStep` antes de chamar `autoLayout`/`collapse`/`align`).

## Decisões cravadas (não reabrir sem motivo novo)

- Sem banco de dados nem contas. O app funciona inteiro só com o navegador;
  o servidor é opcional: funções da Vercel em `api/` guardam cada funil como
  arquivo no Vercel Blob, atrás de uma senha única (Basic Auth) e de uma
  chave de LLM (Bearer). Ver "Funis no servidor" em `ARCHITECTURE.md`.
- Funil só sai do navegador por lápide do servidor mais nova que a última
  edição local, nunca por "sumiu da lista" (`src/lib/cloudSync.ts`). Mexer
  nessa regra pode apagar mapa do usuário.
- `shared/` e `api/_lib/auth.ts` sem import relativo: Vite, Node puro (MCP
  local) e funções da Vercel pedem extensão de import diferente.
- CSS puro com custom properties em `globals.css`, não Tailwind — app
  pequeno, tokens em `:root` já dão o controle de dark/editorial que o
  padrão pede.
- Seleção de nó no canvas é *sempre* lida da store (`selectedNodeIds`, e
  `selectedNodeId` só quando há uma), nunca do estado interno `selected` do
  React Flow — os dois divergem (React Flow tem seleção própria por clique) e
  isso já causou um bug real (anel de seleção não batendo com o Inspector).
  As mudanças `select` do React Flow (Shift+clique, Shift+arrastar) viram a
  lista na store e não são gravadas no nó; o Canvas devolve `selected` pro
  React Flow a partir da store.
- `tsconfig.app.json`/`tsconfig.node.json` precisam de `noEmit: true`
  mesmo sendo `composite: true` — sem isso, `tsc -b` (rodado no build e no
  pre-commit) esparrama `.js`/`.d.ts` compilado dentro de `src/`.
- Ícone de marca: `@icons-pack/react-simple-icons` primeiro (~20 marcas,
  ícone mono cor tintável). Pra quem não tem lá (LinkedIn, Salesforce,
  Slack, Amazon — removidos do pacote por política de marca), path SVG
  vendorizado em `brandIcons.tsx`, **nunca** uma lib de resolução dinâmica
  tipo `@edusites/icons` — já jogou 2.4MB mortos no bundle uma vez (ver
  `[[MEMORY]]`). Sem logo real disponível, ícone lucide genérico + cor da
  marca (ainda dá pra reconhecer pela cor).
- `mcp/catalogIds.ts` é uma cópia derivada (só dado, sem ícone) do catálogo
  da app — regenerar se o catálogo mudar (ver `[[MEMORY]]`).

<!-- BEGIN:orca-agent-rules -->
## Documentação obrigatória (Linear + GitHub Issues)

Todo trabalho relevante (feature, bugfix, decisão de arquitetura) precisa ficar rastreável — nunca só no chat.

- **Linear**: se a tarefa tem ticket linkado, lê o contexto (`orca linear issue --current --full --json`), comenta o progresso (`orca linear comment add --current --body-file -`) e move o status ao terminar (`orca linear status set --current --to <state>`). Trabalho relevante sem ticket — cria um (`orca linear create --title "..." --team <key>`).
- **GitHub Issues**: abre ou atualiza uma Issue no repo (`gh issue create` / `gh issue comment`) descrevendo o que mudou e por quê, linkando o PR/commit correspondente.
- PR/merge sem Issue e sem ticket do Linear atualizados = trabalho não documentado. Não pula essa etapa.
- Ao criar worktree pra essa tarefa, prefere linkar na criação: `orca worktree create --linear-issue <id|url> --issue <n> ...` em vez de linkar depois.
<!-- END:orca-agent-rules -->

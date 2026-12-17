# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

> Nota: projeto ainda sem tag de versão — tudo fica em `[Unreleased]` até a
> primeira release formal.

## [Unreleased]

### Added

- Novos ícones na aba IA: Twenty (CRM), Resend (e-mail),
  Meta (pixel e conversões) e o grupo "Rastreio do lead" (aviso de cookies,
  saída do site, nota do lead, lead ideal e lead incompleto).
- Nota com imagem: se a primeira linha da nota for o endereço de uma imagem
  (`/imagens/...` do próprio site ou `https://`), o canvas mostra a imagem e o
  resto do texto vira legenda. As imagens em `public/imagens/` ficam atrás da
  senha do site.
- Tela de início (Home) — galeria de todos os funis em cards (nome, nº de
  etapas, "atualizado há X"), ordenada por mais recente. Substitui o
  dropdown de troca de funil na toolbar; "Novo funil", duplicar e excluir
  passaram pra cá, junto com "Conectar agente" e "Importar" (são ações da
  lista toda, não de um funil aberto).
- Undo/redo (`Cmd/Ctrl+Z` / `Cmd/Ctrl+Shift+Z`) sobre o conteúdo dos boards,
  com botões na toolbar — pan/zoom e troca de board não entram no histórico.
- Atalhos de teclado: `Delete`/`Backspace` remove a etapa ou conexão
  selecionada, `Cmd/Ctrl+D` duplica a etapa selecionada.
- Excluir conexão — clicar numa seta seleciona (realce azul) e
  Delete/Backspace ou o botão "Remover conexão" no painel lateral apaga.
- Botão **Organizar** no canvas — reorganiza as etapas automaticamente em
  camadas (fontes → páginas → ações), layout próprio em camadas com uma
  passada de baricentro pra reduzir cruzamento de linha (sem dependência
  nova tipo dagre).
- Seletor de tema claro/escuro/sistema na toolbar, aplicado antes do
  primeiro paint (sem flash), tokens seguindo o modo Sistema/App do design
  system Bora Automatizar.
- Scaffold de app desktop (Tauri 2, `src-tauri/`) mirando macOS/Windows/
  Linux — troca a sincronização por File System Access API (picker por
  aba/origem) por acesso nativo direto a `~/.funnely/boards`, sem picker,
  sempre conectado. **Ainda não compilado/testado** — bloqueado por espaço
  em disco na máquina de dev; config revisada mas sem build verificado em
  nenhuma plataforma ainda.

### Fixed

- `updatedAt` de um board não deveria mudar só por abrir/selecionar —
  eventos internos do React Flow (`dimensions`, `select`) estavam contando
  como edição, o que fazia a ordenação "mais recente" da Home ficar errada
  só de olhar pro funil.

### Added

- Canvas visual de planejamento de funil (React Flow) — arrastar/clicar pra
  adicionar etapa, conectar puxando de uma borda até outra, pan/zoom,
  minimapa.
- Paleta com 3 abas fiéis ao Funnelytics: **Sources** (72 fontes de tráfego,
  logo de marca real quando existe), **Pages** (15 miniaturas de página com
  CTA) e **Actions** (22 eventos de conversão em losango colorido). Busca
  por nome dentro de cada aba.
- Múltiplos funis (boards): criar, duplicar, trocar, renomear, excluir.
- Inspector lateral pra editar nome/link/observações da etapa selecionada.
- Export do funil como `.json` e como imagem `.png`; import de `.json`.
- Autopersistência em `localStorage`.
- Server MCP (`mcp/server.ts`) — deixa um agente listar o catálogo e
  criar/editar funil (`create_board`, `add_node`, `connect_nodes`, etc.)
  sem UI.
- Sincronização opcional com pasta em disco via File System Access API
  (`Conectar agente` na toolbar) — o mesmo arquivo que o server MCP
  escreve aparece no app, e vice-versa.
- Identidade visual Bora Automatizar (modo Sistema/App): paleta neutra
  dark-first, azul de marca `#0060F0`, tipografia Sora (empacotada
  localmente, sem CDN).
- Suíte de testes unitários (Vitest) pra store: adicionar nó, conectar
  aresta, cascata de delete, round-trip de export/import, fallback de item
  de catálogo desconhecido.
- Documentação de projeto: `CLAUDE.md`, `MEMORY.md`, `ARCHITECTURE.md`.

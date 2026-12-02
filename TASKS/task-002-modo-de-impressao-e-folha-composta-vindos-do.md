# 🧩 Task 002 — Modo de impressão e folha composta vindos do Storytype 0.7.0

- Status: pending
- Type: refactor
- Assignee: sidarta-veloso

## Description

Troca o modo de impressão, o CSS dos fragmentos, a escala da arte e a montagem da folha locais pelo usePrintMode, print-fragment, print-geometry e PrintSheetGrid do @storytype/components 0.7.0; a cor da marca fica no print-view.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] `@storytype/components` de ^0.4.0 para ^0.7.0 (fora da quarentena do pnpm, por ser pacote próprio)
- [x] Apagar `shared/print-mode`, `layout/fragment-css`, `layout/art-scale` e `module/sheet-css`; os casos de teste vivem no Storytype
- [x] `SheetPage` monta a folha com `PrintSheetGrid`; a barra de tela fica aqui (`module/sheet-chrome-css.ts`)
- [x] Cor da marca em `.print-sheet-page` (`--storytype-print-ink`, `--storytype-print-muted`, classe `storytype-print-scope`)
- [x] Seed, READMEs e testes com os nomes `storytype-print-*`
- [x] Testes, typecheck, lint, build e Directus 11.17.4 em Docker (colorido e preto e branco, como Supervisor)

## Notes

A lista do que trocar veio da task-026 do Storytype. O `@storytype/components/styles` entra inteiro no bundle (cerca de 29 kB); só declara variáveis em `:where(:root)` e o resto é escopado, então não altera o restante do app do Directus.

O taskin passou de `autopilot` para `assisted` enquanto o repositório não tem remoto: em autopilot ele tenta sincronizar com o `origin` e falha. Voltou para `autopilot` em 02/12/2026, com o remoto criado.

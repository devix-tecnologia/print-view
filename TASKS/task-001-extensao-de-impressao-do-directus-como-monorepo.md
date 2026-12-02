# 🧩 Task 001 — Extensão de impressão do Directus como monorepo próprio

- Status: pending
- Type: feat
- Assignee: sidarta-veloso

## Description
Traz a extensão de impressão (hook print-setup, layout print, módulo print-sheet e a coleção print_settings) para um monorepo da Devix, neutra, com o contrato num pacote separado, para qualquer projeto usar.

## Tasks
<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [ ] Monorepo pnpm no padrão da devix-stack (turbo, biome, taskin)
- [ ] Pacote `@devix-tecnologia/print-view-contract`: tipos e funções puras de `print_settings`
- [ ] Pacote `@devix-tecnologia/print-view`: bundle com hook, layout e módulo
- [ ] Exemplos, testes e textos neutros, sem vocabulário de projeto consumidor
- [ ] Storybook, tradução en-US/pt-BR e ambiente de teste em Docker (Directus 11.17.4)
- [ ] README com a configuração por coleção e a lista do que falta para publicar

## Notes
Publicar no npm, criar o repositório no GitHub e escolher a licença dependem de decisão de Sidarta Veloso; ficam listados no README.

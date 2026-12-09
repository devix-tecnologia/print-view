# 🧩 Task 003 — Banner no padrão Devix, README sem pendências e publicação no npm

- Status: pending
- Type: docs
- Assignee: sidarta-veloso

## Description

README abre com o banner no padrão dos repositórios da Devix (PNG 1280x420 com cantos transparentes), sem a lista de pendências; publishConfig e o fluxo de publicação com trusted publishing, como na devix-stack; primeira publicação dos pacotes no npm.

## Tasks

<!-- [x] feito · [ ] em aberto · [ ] ... — adiado: <razão> para o que se decidiu não fazer -->
- [x] Banner em `docs/banner.png` (PNG 1280x420 RGBA, cantos transparentes), gerado de `docs/banner.html` por `pnpm banner`
- [x] README da raiz e dos pacotes abrindo com o banner e os badges; sem a lista de pendências
- [x] `publishConfig` nos pacotes e `publicar.yml` com trusted publishing, no molde da devix-stack
- [x] `@devix-tecnologia/directus-schema-sdk` no npm e o `link:` trocado por `^0.1.0`
- [x] Primeira publicação dos dois pacotes (0.1.0, em 09/12/2026) e o trusted publisher de cada um

## Notes

A primeira versão de um pacote novo no npm sai pela sessão do npm de Sidarta Veloso (o npm só aceita trusted publisher em pacote que já existe); as seguintes saem pelo workflow.

Dependências conferidas em 02/12/2026: Storybook 10.6.10, Vitest 5, jsdom 31 e
Playwright 1.65. Ficam onde estão, de propósito:

- `vue` 3.5.43 exato: o `@directus/extensions-sdk` fixa essa versão, e outra
  divide os tipos do Vue em duas cópias. No Directus o Vue é o do app.
- TypeScript em duas versões: `typescript` 6.0 é o que as ferramentas carregam
  (o compilador de SFC do Vue usa a API JS para resolver os tipos de
  `defineProps`, e a API da 7 ainda é `typescript/unstable/*`), e
  `typescript-native` (a 7) é o `tsc` do typecheck e do build do contrato,
  chamado pelo caminho. Sai a 6.0 quando o Vue usar a API da 7.
- `@directus/types` 16 e `vue-router` 4: o Directus 11.17.4 traz os types 15 e
  o vue-router 4; as versões novas são de outro host.
- `@types/node` 24: acompanha o Node 24 do `.tool-versions`.

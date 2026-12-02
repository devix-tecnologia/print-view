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
- [ ] `@devix-tecnologia/directus-schema-sdk` no npm e o `link:` trocado por `^0.1.0`
- [ ] Primeira publicação dos dois pacotes e o trusted publisher de cada um

## Notes

A primeira versão de um pacote novo no npm sai pela sessão do npm de Sidarta Veloso (o npm só aceita trusted publisher em pacote que já existe); as seguintes saem pelo workflow.

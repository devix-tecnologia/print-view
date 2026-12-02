![print-view](docs/banner.png)

[![npm](https://img.shields.io/npm/v/@devix-tecnologia/print-view)](https://www.npmjs.com/package/@devix-tecnologia/print-view)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-yellow.svg)](LICENSE)
[![Directus](https://img.shields.io/badge/Directus-11.17.4%2B-6644FF)](https://directus.io)

# print-view

Layout de impressão genérico para o Directus 11: cartões com seleção, imprimir
um item, os marcados ou todos, e a folha para a gráfica (sangria, marcas de
corte, cópias, A4/A3/personalizada, colorido ou preto e branco). Cada coleção
se configura por uma linha em `print_settings`, que a extensão cria sozinha.

| pacote                                                                  | o que é                                                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [`@devix-tecnologia/print-view`](packages/directus-extension/README.md) | o bundle do Directus: hook `print-setup`, layout `print`, módulo `print-sheet` |
| [`@devix-tecnologia/print-view-contract`](packages/contract/README.md)  | o contrato em TypeScript puro, para outras extensões citarem sem o bundle      |

A folha composta e o modo preto e branco vêm do
[`@storytype/components`](https://www.npmjs.com/package/@storytype/components)
(`PrintSheetGrid`, `usePrintMode`), que servem também a projetos sem Directus.

## Instalação

```bash
pnpm add @devix-tecnologia/print-view
```

Ou copie `dist/` e `package.json` do pacote para `extensions/print-view/` do
Directus. A configuração por coleção está no
[README da extensão](packages/directus-extension/README.md).

## Desenvolvimento

Node 24 e pnpm 12 (`.tool-versions`).

```bash
pnpm install
pnpm build        # contrato (tsc) e bundle (directus-extension build)
pnpm test         # vitest, sem Docker
pnpm lint         # biome
pnpm typecheck
pnpm storybook    # porta 6010, com en-US/pt-BR na barra
pnpm verify       # Directus 11.17.4 em Docker na porta 8096, com seed e provas
pnpm banner       # gera docs/banner.png a partir de docs/banner.html
```

Tarefas no taskin (`TASKS/`), na `develop`.

## Publicação

Cada pacote sai no npm quando a versão do `package.json` dele chega à `main`:
o workflow `publicar.yml` publica o que ainda não está lá, por trusted
publishing, com proveniência.

## Licença

[MIT](LICENSE) © Devix Tecnologia Ltda

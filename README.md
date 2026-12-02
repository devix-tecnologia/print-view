# print-view

Layout de impressão genérico para o Directus 11: cartões com seleção, imprimir
um item, os marcados ou todos, e a folha para a gráfica (sangria, marcas de
corte, cópias, A4/A3/personalizada). Cada coleção se configura por uma linha em
`print_settings`, que a extensão cria sozinha.

| pacote                                                                  | o que é                                                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [`@devix-tecnologia/print-view`](packages/directus-extension/README.md) | o bundle do Directus: hook `print-setup`, layout `print`, módulo `print-sheet` |
| [`@devix-tecnologia/print-view-contract`](packages/contract/README.md)  | o contrato em TypeScript puro, para outras extensões citarem sem o bundle      |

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
```

O provisionamento de `print_settings` usa o `@devix-tecnologia/directus-schema-sdk`
da devix-stack. Enquanto ele não está no npm, a dependência aponta para o
checkout local em `../devix-stack-novo/packages/directus-schema-sdk` (caminho
padrão das máquinas), que precisa do `dist` gerado: `pnpm --filter
@devix-tecnologia/directus-schema-sdk build` dentro da devix-stack.

Tarefas no taskin (`TASKS/`), na `develop`.

## O que falta para publicar

Nada disto foi feito; cada item depende de decisão de Sidarta Veloso.

1. **Licença.** Os `package.json` dizem `SEE LICENSE IN LICENSE`, herdado da
   origem, e não há arquivo `LICENSE`. A devix-stack usa MIT. Sem a escolha, o
   pacote não deve ir ao npm.
2. **`@devix-tecnologia/directus-schema-sdk` no npm.** Publicar a 0.1.0 da
   devix-stack e trocar o `link:` do `packages/directus-extension/package.json`
   por `^0.1.0`. Até lá, este repositório só instala onde a devix-stack estiver
   no caminho padrão, e um CI não instala.
3. **Repositório no GitHub.** Criado em
   [devix-tecnologia/print-view](https://github.com/devix-tecnologia/print-view),
   privado, com a `develop` como branch padrão. Falta decidir se fica público
   (depende da licença), acrescentar `publishConfig` (registry e
   `access: public`, como na devix-stack) e o fluxo de publicação com trusted
   publishing.
4. **npm.** Publicar `@devix-tecnologia/print-view-contract` antes do bundle;
   o bundle o embute no build, então ele só precisa estar publicado para quem
   quiser o contrato sozinho.
5. **Troca no projeto de origem.** O primeiro consumidor ainda usa a cópia
   antiga da extensão; trocar pelo pacote é um passo à parte, com as regras
   daquele repositório. O que muda para ele:
   - o pacote e o caminho do contrato (`@devix-tecnologia/print-view-contract`);
   - os tipos ganharam o prefixo `I` (`IPrintSettings`, `ISheetOptions`,
     `IUrlTemplateContext`);
   - o modo de impressão e a folha composta vêm do `@storytype/components`
     0.7.0 (`usePrintMode`, `PrintSheetGrid`): chave `storytype-print-mode` no
     `localStorage`, classe `storytype-print-bw` e as variáveis
     `--storytype-print-ink`, `--storytype-print-ink-2` e
     `--storytype-print-muted`. Um fragmento que pintava com as variáveis do
     tema de relatório precisa passar a usar estas para seguir o modo preto e
     branco;
   - a pasta da extensão no Directus passa a ser `extensions/print-view/`.

#!/usr/bin/env bash
# Publica no npm cada pacote do workspace cuja versão ainda não está lá.
# Roda dentro de `pnpm -r exec`, que percorre os pacotes em ordem de
# dependência: um pacote só sobe depois dos que ele usa.
#
# `pnpm pack` troca `workspace:^` por faixa real; o `npm publish` do tarball
# usa a identidade OIDC do GitHub Actions (trusted publishing), sem token, e
# anexa a proveniência.
#
# Pacote que ainda não existe no npm não tem trusted publisher (o npm só o
# aceita num pacote que já existe), então o workflow o pula com um aviso que
# traz os comandos da primeira publicação, e segue para os outros. Quem tem
# acesso ao escopo publica essa primeira versão uma vez, com
# PUBLICAR_PACOTE_NOVO=1. No Actions, um pacote que depende de outro pulado
# também é pulado: publicado, ele apontaria para uma versão que não existe.
set -euo pipefail

nome=$(node -p "require('./package.json').name")
versao=$(node -p "require('./package.json').version")
privado=$(node -p "Boolean(require('./package.json').private)")

if [ "$privado" = "true" ]; then
  echo "· $nome é privado, não publica"
  exit 0
fi

# Pacote que declara outro registry no publishConfig (ou acesso restrito) é
# pacote de registry privado: publicá-lo aqui o vazaria no npm público. Falha
# alto em vez de pular — um pacote assim não deveria estar neste workflow.
fora_do_npm=$(node -e '
  const p = require("./package.json").publishConfig ?? {};
  const npm = /^https:\/\/registry\.npmjs\.org\/?$/;
  const achados = Object.entries(p)
    .filter(([k, v]) => (k === "registry" || k.endsWith(":registry")) && !npm.test(v))
    .map(([k, v]) => `${k}=${v}`);
  if (p.access === "restricted") achados.push("access=restricted");
  console.log(achados.join(" "));
')
if [ -n "$fora_do_npm" ]; then
  echo "::error::$nome declara publishConfig de registry privado ($fora_do_npm): não publica no npm público"
  exit 1
fi

# O registry do escopo vence o `--registry`; fixar os dois impede que um
# `.npmrc` de máquina responda por outro registro.
npm_publico=(--registry https://registry.npmjs.org/)
case "$nome" in
  @*/*) npm_publico+=("--${nome%%/*}:registry=https://registry.npmjs.org/") ;;
esac

if npm view "$nome@$versao" version "${npm_publico[@]}" >/dev/null 2>&1; then
  echo "· $nome@$versao já está no npm"
  exit 0
fi

# Registro dos pacotes pulados nesta execução do Actions (RUNNER_TEMP é novo a
# cada job). Fora do Actions não há registro: a publicação manual é de um
# pacote só.
pulados="${RUNNER_TEMP:+$RUNNER_TEMP/pacotes-novos-pulados.txt}"

pular() {
  echo "::warning::$nome@$versao não publicado: $1"
  [ -n "$pulados" ] && echo "$nome" >> "$pulados"
  exit 0
}

if [ -n "$pulados" ] && [ -s "$pulados" ]; then
  dependencia_pulada=$(PULADOS="$pulados" node -e '
    const fs = require("fs");
    const pulados = new Set(fs.readFileSync(process.env.PULADOS, "utf8").split("\n").filter(Boolean));
    const p = require("./package.json");
    const deps = { ...p.dependencies, ...p.peerDependencies, ...p.optionalDependencies };
    console.log(Object.keys(deps).filter((d) => pulados.has(d)).join(" "));
  ')
  if [ -n "$dependencia_pulada" ]; then
    pular "depende de $dependencia_pulada, que ainda não está no npm"
  fi
fi

# A versão não está lá: o pacote existe? Só um E404 conta como pacote novo;
# outro erro (rede, registry fora) falha, para não pular uma publicação.
if ! saida_do_view=$(npm view "$nome" name "${npm_publico[@]}" 2>&1); then
  if ! grep -q E404 <<< "$saida_do_view"; then
    echo "::error::não foi possível consultar $nome no npm: $(tail -1 <<< "$saida_do_view")"
    exit 1
  fi
  if [ "${PUBLICAR_PACOTE_NOVO:-}" != "1" ]; then
    echo "$nome ainda não existe no npm. A primeira versão sai uma vez, da raiz do print-view"
    echo "na main, por quem tem acesso ao escopo, com uma sessão do npm com 2FA:"
    echo "    npx -y npm@11.21.2 login --auth-type=web"
    echo "    pnpm install --frozen-lockfile && pnpm build"
    echo "    pnpm --filter $nome exec env PUBLICAR_PACOTE_NOVO=1 bash \"\$PWD/.github/scripts/publicar-pendentes.sh\""
    echo "Depois, o trusted publishing, para as próximas versões saírem por este workflow:"
    echo "    npx -y npm@11.21.2 trust github $nome --repo devix-tecnologia/print-view --file publicar.yml --allow-publish --yes"
    pular "pacote novo, sem trusted publisher. Os comandos da primeira publicação estão no log"
  fi
fi

destino="${RUNNER_TEMP:-/tmp}/pacotes"
mkdir -p "$destino"
tarball=$(pnpm pack --pack-destination "$destino" | tail -1)
echo "↑ publicando $nome@$versao"
npm publish "$tarball" --access public "${npm_publico[@]}" ${PUBLICAR_DRY_RUN:+--dry-run}

# Releases e verificação

Como os commits, as versões e as releases funcionam neste repositório.

## Quem faz o quê

| Ferramenta          | Responsabilidade                                                                           | Arquivos                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Commitizen + cz-git | Assistente interativo para escrever o commit (`npm run commit`).                           | `commitlint.config.js` (campo `prompt`), `package.json`                                               |
| Commitlint + Husky  | Bloqueia mensagens fora do padrão no hook `commit-msg` e, nas PRs, no job `commits` do CI. | `commitlint.config.js`, `.husky/commit-msg`, `.github/workflows/ci.yml`                               |
| **Release Please**  | **Único dono de versão, `CHANGELOG.md`, tag e GitHub Release.**                            | `release-please-config.json`, `.release-please-manifest.json`, `.github/workflows/release-please.yml` |
| `release.yml`       | Anexa pacote, SBOM, `SHA256SUMS` e atestação à release criada pelo Release Please.         | `.github/workflows/release.yml`                                                                       |
| git-cliff           | Changelog detalhado só para consulta. Não escreve em `CHANGELOG.md` nem decide versão.     | `cliff.toml`                                                                                          |

`npm run release:check` confere essa coerência (versão do manifesto igual à do `package.json`, git-cliff fora do `CHANGELOG.md`, escopo do PR de release aceito pelo Commitlint, action fixada por SHA).

## Padrão de commits

[Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/), em inglês: `<type>(<scope>): <description>`. A lista de tipos, escopos e exemplos está no [README](../README.md#-commits-e-releases) e as regras exatas em [`commitlint.config.js`](../commitlint.config.js).

| Commit                                                     | Efeito na próxima versão      |
| ---------------------------------------------------------- | ----------------------------- |
| `feat`                                                     | MINOR                         |
| `fix`, `perf`, `revert`, `refactor`, `docs`, `build`, `ci` | PATCH (aparecem no changelog) |
| `style`, `test`, `chore`                                   | não geram release sozinhos    |
| `!` no tipo ou rodapé `BREAKING CHANGE:`                   | MAJOR                         |

## Como uma release acontece

1. Commits entram na `main` (por Pull Request).
2. O workflow `release-please.yml` abre ou atualiza o PR `chore(release): X.Y.Z` com a nova versão (`package.json` e `package-lock.json`), o manifesto e o `CHANGELOG.md`. **Nenhuma release sai sem o merge desse PR.**
3. Ao fazer o merge, o Release Please cria a tag `vX.Y.Z` e a GitHub Release, e o job `assets` chama o `release.yml`.
4. O `release.yml` gera o pacote, o SBOM e o `SHA256SUMS`, atesta a proveniência e anexa tudo à release.

O site continua sendo publicado pela Vercel a partir da `main`, de forma independente.

Para lançar uma versão específica (por exemplo, `1.1.0`), faça um commit vazio com o rodapé `Release-As: 1.1.0` na `main`.

## Configuração necessária no GitHub

O fluxo depende de ajustes que só o dono do repositório consegue fazer:

- **Settings → Actions → General → Workflow permissions:** marque **Allow GitHub Actions to create and approve pull requests**. Sem isso, o Release Please não consegue abrir o PR de release.
- **Checks no PR de release:** PRs abertas com o `GITHUB_TOKEN` não disparam outros workflows (regra do GitHub contra loops). Se a `main` exige checks obrigatórios, o PR de release ficará sem eles e não poderá ser integrado. Há duas saídas: criar o segredo `RELEASE_PLEASE_TOKEN` (token fine-grained com **Contents** e **Pull requests** de escrita, ou um GitHub App), que o workflow usa automaticamente no lugar do `GITHUB_TOKEN`; ou integrar com permissão de administrador.
- **Merge:** o histórico atual usa _merge commits_, e o Release Please lê os commits individuais. Com _squash merge_, o título da PR vira a mensagem do commit na `main` e precisa estar no padrão Conventional Commits.
- O job `commits` do CI não é obrigatório até você adicioná-lo aos checks da proteção da `main`.

## Primeira execução e o `CHANGELOG.md` atual

O manifesto parte de `1.0.3`, a última release publicada. O `CHANGELOG.md` é escrito à mão no formato Keep a Changelog e termina em `1.0.0`; o Release Please **insere cada nova seção acima da seção `[Não lançado]`**, sem apagá-la. Antes de integrar o primeiro PR de release, revise o arquivo: mova o conteúdo de `[Não lançado]` para uma seção de versão ou remova o que o Release Please já gerou a partir dos commits, para não duplicar. Depois disso, o arquivo passa a ser mantido pela ferramenta.

## Changelog detalhado com git-cliff

```bash
npm run changelog              # completo, em CHANGELOG.cliff.md (ignorado pelo Git)
npm run changelog:latest       # última versão, no terminal
npm run changelog:check        # valida o cliff.toml e a renderização
npx git-cliff 1.0.2..v1.0.3    # entre duas versões
npx git-cliff --unreleased     # o que entrará na próxima versão
```

As categorias são Adicionado, Corrigido, Desempenho, Refatoração, Documentação, Testes, Dependências/Build, Integração contínua, Estilo, Manutenção e Outras alterações (commits antigos fora do padrão). Alterações incompatíveis aparecem em destaque no topo de cada versão. Merges são ignorados.

## O que a release contém

| Arquivo                          | Conteúdo                                                                                      |
| -------------------------------- | --------------------------------------------------------------------------------------------- |
| `portfolio-vX.Y.Z.tar.gz`        | Código-fonte da tag (`git archive`)                                                           |
| `portfolio-vX.Y.Z.sbom.cdx.json` | SBOM CycloneDX 1.5 das dependências de produção, gerado do `package-lock.json` com `npm sbom` |
| `SHA256SUMS`                     | Hashes SHA-256 dos dois arquivos acima                                                        |

O pacote e o SBOM recebem uma atestação de proveniência assinada via [Sigstore](https://www.sigstore.dev/) (`actions/attest-build-provenance`).

## Verificar uma release

```bash
sha256sum -c SHA256SUMS
gh attestation verify portfolio-vX.Y.Z.tar.gz --repo tirolasca/Portfolio
gh attestation verify portfolio-vX.Y.Z.sbom.cdx.json --repo tirolasca/Portfolio
```

> A cadeia Release Please → `release.yml` ainda não foi executada no GitHub. A primeira release criada por ela valida o processo; até lá, nenhuma release nova deve ser descrita como assinada.

## Tags antigas sem o prefixo `v`

O repositório tem `1.0.1` e `1.0.2` (sem `v`), além de `v1.0.0` e `v1.0.3`. O git-cliff aceita os dois formatos e o Release Please parte de `v1.0.3`, então nada precisa ser feito para o fluxo funcionar. Se quiser padronizar, a partir de um clone com permissão de escrita:

```bash
git tag v1.0.1 "1.0.1^{commit}" && git push origin v1.0.1
git tag -d 1.0.1 && git push origin :refs/tags/1.0.1
```

Cuidados: quem já clonou ainda terá a tag antiga (`git tag -d 1.0.1`), e uma GitHub Release associada à tag antiga precisa ser editada para apontar para a nova. Faça isso fora do PR de release e nunca mexa em `v1.0.3`, que é a referência do manifesto.

## SBOM localmente

```bash
npm sbom --sbom-format cyclonedx --package-lock-only --omit=dev > sbom.cdx.json
```

O Dependabot e o OSV-Scanner continuam sendo as fontes de alerta de vulnerabilidades; o SBOM é o inventário que quem consome o código pode usar nas próprias ferramentas.

Veja também: [Conformidade OpenSSF](openssf-compliance.md) e [Dependências](dependencies.md).

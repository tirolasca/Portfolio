# Releases e verificação

Como as versões são nomeadas, publicadas e verificadas.

## Padrão de versão

- Tags no formato `vX.Y.Z` ([SemVer](https://semver.org/lang/pt-BR/)), sempre com o prefixo `v`.
- Cada versão tem uma seção no [`CHANGELOG.md`](../CHANGELOG.md) (Adicionado, Alterado, Corrigido, Segurança).
- Para publicar: atualize o `CHANGELOG.md` e a `version` do `package.json`, faça o merge na `main` e crie a tag.

```bash
git switch main && git pull
git tag -s vX.Y.Z -m "vX.Y.Z"   # -s assina a tag (exige chave configurada)
git push origin vX.Y.Z
```

O envio da tag aciona o workflow [`release.yml`](../.github/workflows/release.yml), que só aceita o padrão `vX.Y.Z`.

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

> O workflow ainda não foi executado. A primeira tag `vX.Y.Z` criada depois dele valida o processo; até lá, nenhuma release deve ser descrita como assinada.

## Padronizar as tags antigas

Hoje existem `v1.0.0` (correta) e `1.0.1` (sem o prefixo, tag leve no commit `60ecdac`). Para corrigir, a partir de um clone com permissão de escrita:

```bash
git tag v1.0.1 "1.0.1^{commit}"   # cria a tag nova no mesmo commit
git push origin v1.0.1
git tag -d 1.0.1                  # remove a antiga localmente
git push origin :refs/tags/1.0.1  # remove a antiga no GitHub
```

Cuidados:

- Quem já clonou o repositório ainda terá a tag antiga e pode removê-la com `git tag -d 1.0.1`.
- O workflow de release não será disparado, porque o commit `60ecdac` não contém o `release.yml`.
- Se existir uma GitHub Release associada à `1.0.1`, edite-a para apontar para `v1.0.1`.
- A `version` do `package.json` está em `1.0.0`; alinhe com a tag publicada.

## SBOM localmente

```bash
npm sbom --sbom-format cyclonedx --package-lock-only --omit=dev > sbom.cdx.json
```

O Dependabot e o OSV-Scanner continuam sendo as fontes de alerta de vulnerabilidades; o SBOM é o inventário que quem consome o código pode usar nas próprias ferramentas.

Veja também: [Conformidade OpenSSF](openssf-compliance.md) e [Dependências](dependencies.md).

# Conformidade OpenSSF

Avaliação do repositório frente ao **OpenSSF Best Practices Badge** e ao **OpenSSF Security Baseline**, com evidência verificável em cada linha.

- **Data:** 29/11/2026
- **Fonte dos selos:** os valores abaixo (nível _passing_, 67 de 67 critérios, em 25/11/2026; baseline nível 1) vêm de `src/data/metrics.ts` e do `README.md`. Esta avaliação **não os reconfirmou** nos sites da OpenSSF.
- **Limite:** a matriz agrupa os controles por tema. Ela não substitui o mapeamento item a item com os identificadores oficiais do [Baseline](https://baseline.openssf.org/) e dos [critérios do Badge](https://www.bestpractices.dev/criteria), que deve ser feito na própria página do projeto.

Legenda: ✅ implementado · 🟡 parcial · ❌ não implementado · ➖ não aplicável.

## Situação geral

| Padrão               | Situação declarada           | Observação                                                               |
| -------------------- | ---------------------------- | ------------------------------------------------------------------------ |
| Best Practices Badge | _passing_, 67/67 (declarado) | Não há declaração de conformidade integral com níveis acima de _passing_ |
| Security Baseline    | Nível 1 (declarado)          | Há lacunas relevantes na integridade de releases (abaixo)                |

Não se declara conformidade integral: existem itens parciais e pendentes.

## Matriz de conformidade

| Requisito                                    | Situação | Evidência                                                                                             | Lacuna                                                                        | Ação necessária                                                                          |
| -------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Identificação e descrição do projeto         | ✅       | `README.md`, site publicado                                                                           | —                                                                             | —                                                                                        |
| Documentação de uso e arquitetura            | ✅       | `docs/usage.md`, `docs/architecture.md`                                                               | —                                                                             | Manter atualizada                                                                        |
| Licença de código aberto                     | ✅       | `LICENSE` (MIT), `LICENSES/`                                                                          | —                                                                             | Atualizar `LICENSES/` ao mudar dependências                                              |
| Processo de contribuição                     | ✅       | `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE/`, `.github/PULL_REQUEST_TEMPLATE.md`                      | —                                                                             | —                                                                                        |
| Código de conduta                            | ✅       | `CODE_OF_CONDUCT.md`                                                                                  | —                                                                             | —                                                                                        |
| DCO / sign-off                               | 🟡       | Documentado em `CONTRIBUTING.md`                                                                      | Nenhum dos 20 últimos commits tem `Signed-off-by`; sem verificação automática | Decidir entre app DCO ou checagem manual e adotar `git commit -s`                        |
| Política de segurança e canal privado        | ✅       | `SECURITY.md` (Private Vulnerability Reporting)                                                       | Prazos definidos agora, ainda não exercitados                                 | Confirmar que o recurso está ativo em Settings                                           |
| Governança e papéis                          | 🟡       | `GOVERNANCE.md`                                                                                       | Um único mantenedor, sem segunda revisão                                      | Segundo revisor, se o projeto crescer                                                    |
| Controle de versão e histórico público       | ✅       | Repositório Git no GitHub                                                                             | —                                                                             | —                                                                                        |
| Commits assinados                            | 🟡       | Procedimento em `CONTRIBUTING.md#commits-assinados`                                                   | Nenhum commit recente é assinado; depende da sua chave                        | Configurar a chave de assinatura e ativar “Require signed commits” na proteção da `main` |
| Testes automatizados                         | ✅       | Vitest (153 testes), Playwright + axe; executados no CI                                               | Cobertura não é exigida como limite                                           | Avaliar limite mínimo de cobertura                                                       |
| Análise estática                             | ✅       | CodeQL, ESLint, Stylelint, TypeScript                                                                 | —                                                                             | —                                                                                        |
| Varredura de dependências                    | ✅       | OSV-Scanner, Dependabot                                                                               | —                                                                             | —                                                                                        |
| Detecção de segredos                         | ✅       | Gitleaks                                                                                              | —                                                                             | —                                                                                        |
| Segurança de CI/CD                           | ✅       | Actions fixadas por SHA, permissões explícitas, zizmor; proteção de branch confirmada pelo mantenedor | Configuração do GitHub não verificável pelo código                            | Revisar periodicamente                                                                   |
| Revisão de código                            | 🟡       | PRs obrigatórias (declarado no README)                                                                | Autor e revisor são a mesma pessoa; verificações automáticas compensam        | Segundo revisor                                                                          |
| Controle de acesso e 2FA                     | ✅       | Confirmado pelo mantenedor (29/11/2026)                                                               | Não verificável pelo código                                                   | Revisar periodicamente                                                                   |
| Tratamento de vulnerabilidades               | ✅       | `SECURITY.md`, `docs/security-assessment.md`                                                          | —                                                                             | —                                                                                        |
| Cabeçalhos e CSP                             | ✅       | `vercel.json`, teste de CSP em `tests/security.spec.ts`                                               | `style-src 'unsafe-inline'` (exceção documentada)                             | Remover o `unsafe-inline` se possível                                                    |
| Proteção de dados do visitante               | ✅       | Sem backend, sem cookies próprios, dados só no navegador                                              | Terceiros (GTranslate) fora do controle                                       | Rever a necessidade da tradução                                                          |
| Releases versionadas                         | 🟡       | Tags `v1.0.0` e `1.0.1`; padrão e procedimento em [`releases.md`](releases.md)                        | A tag `1.0.1` ainda precisa ser renomeada para `v1.0.1` (exige push seu)      | Executar os comandos de `docs/releases.md`                                               |
| Integridade de artefatos (hashes)            | 🟡       | `.github/workflows/release.yml` gera `SHA256SUMS`                                                     | Workflow ainda não executado (nenhuma tag `vX.Y.Z` criada depois dele)        | Criar a próxima tag e conferir a release                                                 |
| Assinatura de releases                       | 🟡       | `release.yml` atesta o pacote via Sigstore (`actions/attest-build-provenance`)                        | Não testado; só vale após a primeira release                                  | Verificar com `gh attestation verify`                                                    |
| Proveniência e SBOM                          | 🟡       | `release.yml` gera SBOM CycloneDX (`npm sbom`) e atestação de proveniência                            | Ainda não executado                                                           | Criar a próxima tag e conferir                                                           |
| Aplicável a binários, instaladores, serviços | ➖       | O produto é um site estático                                                                          | —                                                                             | —                                                                                        |

## Releases verificáveis

O workflow [`release.yml`](../.github/workflows/release.yml) roda ao publicar uma tag `vX.Y.Z`: gera o pacote do código (`git archive`), o SBOM CycloneDX, o `SHA256SUMS` e a atestação de proveniência via Sigstore, e anexa tudo à GitHub Release. As permissões `id-token` e `attestations` existem só nesse job, e as actions são fixadas por SHA.

Para verificar uma release baixada:

```bash
sha256sum -c SHA256SUMS
gh attestation verify portfolio-vX.Y.Z.tar.gz --repo tirolasca/Portfolio
```

**O workflow ainda não foi executado.** Enquanto não houver uma tag criada depois dele, nenhuma release deve ser descrita como assinada. As tags antigas (`v1.0.0` e `1.0.1`) não têm atestação, e a tag sem prefixo `v` não dispara o workflow.

## Pendências por prioridade

1. Renomear a tag `1.0.1`, criar a próxima tag `vX.Y.Z` e conferir hashes, SBOM e atestação na release (veja [`releases.md`](releases.md)).
2. Adotar `git commit -s` e decidir sobre a verificação automática do DCO (bloquearia PRs do Dependabot sem tratamento próprio).
3. Configurar a chave de assinatura de commits e ativar a exigência na `main`.
4. Segundo revisor, se o projeto crescer.

Veja também: [`GOVERNANCE.md`](../GOVERNANCE.md), [`SECURITY.md`](../SECURITY.md) e [`security-assessment.md`](security-assessment.md).

# Avaliação de segurança

Avaliação baseada na [arquitetura real](architecture.md) do portfólio. Cada item cita a evidência no repositório; **nada aqui afirma uma vulnerabilidade sem evidência**. Onde algo não pode ser verificado pelo código, isso está dito.

- **Data da avaliação:** 29/11/2026
- **Escopo:** este repositório e o site estático publicado. Os projetos demonstrados (Mercado Livre, NEWELOG, AeroCode, SIGNA) têm código e hospedagem próprios e ficam fora do escopo, exceto pelo que o portfólio expõe sobre eles.
- **Método:** leitura de `vercel.json`, workflows, scripts, conteúdo e documentação. Não houve teste de intrusão manual.

## Sumário

- [Superfície de ataque](#superfície-de-ataque)
- [Ameaças](#ameaças)
- [Dados expostos](#dados-expostos)
- [Resumo dos riscos](#resumo-dos-riscos)
- [Limites desta avaliação](#limites-desta-avaliação)

## Superfície de ataque

| Superfície                     | Descrição                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| Páginas estáticas              | HTML, CSS e JS servidos pela Vercel; sem backend próprio, sem login, sem banco de dados |
| Formulário de contato          | Entrada de texto do visitante enviada ao Formspree ou ao app de e-mail                  |
| Scripts de terceiros           | GTranslate / Google Tradutor, carregados no navegador                                   |
| APIs consumidas                | API pública do GitHub (leitura) e, opcionalmente, `PUBLIC_VITALS_URL`                   |
| Cadeia de suprimentos          | Dependências npm, GitHub Actions e o pipeline de build/deploy                           |
| Conteúdo renderizado como HTML | Descrições de projetos (`set:html`), escritas pelo autor                                |
| Credenciais de teste exibidas  | Contas de demonstração de projetos listadas no site                                     |

## Ameaças

Escala: probabilidade e impacto em **Baixa / Média / Alta**; o risco combina os dois.

### T1 — Cross-Site Scripting (XSS)

- **Descrição:** execução de script injetado no site.
- **Vetores:** `set:html` nas descrições de projetos; dados externos (GitHub); entrada do formulário.
- **Probabilidade:** Baixa. **Impacto:** Alta. **Risco:** Baixo.
- **Mitigações:** CSP sem `unsafe-inline` nem `unsafe-eval` em `script-src`, com o único script inline liberado por hash (`vercel.json`); o conteúdo do `set:html` vem de arquivos versionados e validados por schema (`src/lib/project-schema.ts`); respostas do GitHub são validadas (`core/github-schema.ts`); a entrada do formulário é enviada como dados, não inserida como HTML.
- **Situação:** mitigado. Evidência: `vercel.json`, `tests/security.spec.ts` (confere o hash da CSP). A CSP permite `style-src 'unsafe-inline'` por decisão consciente, documentada em [`security.md`](security.md).

### T2 — Abuso do formulário de contato

- **Descrição:** spam ou envio automatizado; mensagens excessivas.
- **Probabilidade:** Média. **Impacto:** Baixa. **Risco:** Baixo.
- **Mitigações:** campo isca `_gotcha`, limite de 2000 caracteres, timeout de 10 s, validação no cliente (`src/scripts/features/email.ts`). Sem endpoint configurado, o fluxo cai em `mailto:`, que não expõe nenhum serviço.
- **Situação:** parcialmente mitigado. Limite de taxa e filtros de spam dependem do Formspree e **não são verificáveis pelo repositório**. Validação só no cliente não impede quem chama o endpoint diretamente.

### T3 — Dependência npm vulnerável ou maliciosa

- **Descrição:** vulnerabilidade conhecida ou pacote comprometido, direto ou transitivo.
- **Probabilidade:** Média. **Impacto:** Alta. **Risco:** Médio.
- **Mitigações:** `package-lock.json` com `npm ci`; Dependabot com `cooldown` de 7 dias; OSV-Scanner em PRs, na `main` e semanalmente; Knip remove dependências sem uso; `overrides` para versões corrigidas. Veja [`dependencies.md`](dependencies.md).
- **Situação:** mitigado, com monitoramento contínuo. Não há SBOM nem assinatura de artefatos.

### T4 — Comprometimento do CI/CD

- **Descrição:** workflow malicioso ou action adulterada executando código com acesso ao repositório.
- **Probabilidade:** Baixa. **Impacto:** Alta. **Risco:** Médio.
- **Mitigações:** actions fixadas por SHA; `permissions` mínimas em todos os workflows; análise com zizmor; Dependabot atualiza os SHAs; Scorecard monitora práticas.
- **Situação:** mitigado. Configurações do GitHub (proteção de branch, 2FA, aprovação de workflows de forks) **não são verificáveis pelo código**.

### T5 — Script de terceiros (GTranslate)

- **Descrição:** o `script-src` permite `*.gtranslate.net` e domínios do Google; um comprometimento desses serviços executaria código no site.
- **Probabilidade:** Baixa. **Impacto:** Média. **Risco:** Baixo a médio.
- **Mitigações:** origens limitadas na CSP; sem dados sensíveis nem login no site; outros recursos não dependem do script.
- **Situação:** risco aceito. Não há SRI possível para scripts dinâmicos do serviço. Alternativa futura: remover a tradução automática.

### T6 — Credenciais de teste publicadas

- **Descrição:** o site exibe contas de demonstração (NEWELOG, AeroCode e SIGNA) em `src/content/projects`. Se alguma for conta de um sistema real, o acesso fica público.
- **Probabilidade:** Alta (as credenciais são públicas por design). **Impacto:** Depende do sistema; baixo se os ambientes forem só de demonstração.
- **Evidência:** campos `credentials` em `newelog.md`, `aerocode.md` e `signa.md`. Não há evidência no repositório de que sejam contas reais.
- **Mitigações:** o modal informa que são dados de demonstração. O projeto **Mercado Livre não publica credenciais**: o app tem login real e um papel de visitante somente leitura.
- **Situação:** requer confirmação do autor de que cada ambiente é isolado, sem dados reais, e com a conta limitada ao que a demo precisa. Evite senhas reaproveitadas de qualquer outro serviço.

### T7 — Vazamento de segredo no repositório

- **Descrição:** chave ou token versionado por engano.
- **Probabilidade:** Baixa. **Impacto:** Alta. **Risco:** Baixo.
- **Mitigações:** Gitleaks em PRs e semanalmente; `.env.example` só com nomes; variáveis `PUBLIC_*` documentadas como públicas; `.env` no `.gitignore`.
- **Situação:** mitigado. Evidência: `.github/workflows/gitleaks.yml`, `astro.config.mjs`.

### T8 — Clickjacking e incorporação indevida

- **Mitigações:** `frame-ancestors 'self'` e `X-Frame-Options: SAMEORIGIN`. **Risco:** Baixo. **Situação:** mitigado.

### T9 — Indisponibilidade de APIs externas

- **Descrição:** GitHub ou Scorecard fora do ar, ou limite de requisições excedido.
- **Mitigações:** timeout de 8 s em `fetchJson`; a busca do Scorecard falha em silêncio no build; o site funciona sem esses dados. **Risco:** Baixo. **Situação:** mitigado.

### T10 — Vazamento de informação por cabeçalhos e referências

- **Mitigações:** `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restritiva, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy: same-origin`. Varredura passiva do OWASP ZAP semanal (`zap.yml`). **Risco:** Baixo. **Situação:** mitigado.

## Dados expostos

| Dado                                             | Exposição                        | Observação                                                     |
| ------------------------------------------------ | -------------------------------- | -------------------------------------------------------------- |
| Nome, formação, projetos, contatos profissionais | Pública, intencional             | Faz parte do portfólio                                         |
| Currículo em PDF                                 | Pública, intencional             | Revise se há telefone ou endereço que você não queira publicar |
| Atividade pública do GitHub                      | Consultada pelo navegador        | Dados já públicos                                              |
| Rascunho do formulário, tema, conquistas         | Armazenamento local do navegador | Não sai do dispositivo                                         |
| Variáveis `PUBLIC_*`                             | Embutidas no JavaScript          | Não são segredos                                               |
| Contas de demonstração                           | Públicas, intencional            | Veja T6                                                        |

## Resumo dos riscos

| Id  | Ameaça                    | Probabilidade | Impacto     | Risco         | Situação                            |
| --- | ------------------------- | ------------- | ----------- | ------------- | ----------------------------------- |
| T1  | XSS                       | Baixa         | Alta        | Baixo         | Mitigado                            |
| T2  | Abuso do formulário       | Média         | Baixa       | Baixo         | Parcial                             |
| T3  | Dependência vulnerável    | Média         | Alta        | Médio         | Mitigado, monitorado                |
| T4  | Comprometimento do CI/CD  | Baixa         | Alta        | Médio         | Mitigado, configurações a confirmar |
| T5  | Script de terceiros       | Baixa         | Média       | Baixo a médio | Risco aceito                        |
| T6  | Credenciais de teste      | Alta          | A confirmar | A confirmar   | Requer confirmação                  |
| T7  | Segredo no repositório    | Baixa         | Alta        | Baixo         | Mitigado                            |
| T8  | Clickjacking              | Baixa         | Baixa       | Baixo         | Mitigado                            |
| T9  | Indisponibilidade de APIs | Média         | Baixa       | Baixo         | Mitigado                            |
| T10 | Vazamento por cabeçalhos  | Baixa         | Baixa       | Baixo         | Mitigado                            |

## Limites desta avaliação

- Não houve teste dinâmico nem varredura ZAP executada para este documento; os resultados do ZAP ficam no workflow `zap.yml`.
- Configurações do GitHub e da Vercel (proteção de branch, 2FA, variáveis de ambiente, Private Vulnerability Reporting) não são visíveis no código.
- O comportamento real do GTranslate, do Formspree e da API do GitHub não pôde ser validado offline.

Veja também: [`security.md`](security.md), [`SECURITY.md`](../SECURITY.md) e a [governança](../GOVERNANCE.md).

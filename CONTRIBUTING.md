# Como contribuir

Obrigado pelo interesse em contribuir com o **Portfolio**! Este documento descreve o fluxo para propor correções, melhorias e documentação.

## Antes de começar

- Consulte as [Issues abertas](https://github.com/tirolasca/Portfolio/issues) para verificar se o assunto já está sendo discutido.
- Para mudanças maiores, abra uma Issue antes de implementar. Explique o problema ou a melhoria proposta para alinhar o escopo.
- Para correções pequenas de documentação ou erros evidentes, você pode abrir diretamente uma Pull Request.
- Se não tiver permissão para criar branches neste repositório, faça um fork e envie a Pull Request a partir dele.

## Requisitos

- **Node.js 26.13.0 ou superior**, conforme definido em `package.json` e utilizado pelo CI.
- **npm**, que acompanha o Node.js.
- **Git**.
- Para os testes de navegador: Chromium instalado pelo Playwright.

## Preparar o ambiente

1. Faça um fork do repositório, se necessário.
2. Clone seu fork:

   ```bash
   git clone https://github.com/SEU-USUARIO/Portfolio.git
   cd Portfolio
   ```

3. Instale as dependências:

   ```bash
   npm ci
   ```

   A instalação também prepara os hooks locais do Husky. O hook `pre-commit` executa verificações nos arquivos preparados por meio do lint-staged e o hook `commit-msg` valida a mensagem com o Commitlint (veja [Mensagens de commit](#mensagens-de-commit)).

4. Crie uma branch descritiva a partir de `main`:

   ```bash
   git switch -c fix/descrição-curta
   ```

   Exemplos de prefixos: `fix/` para correções, `feat/` para funcionalidades, `docs/` para documentação, `test/` para testes e `chore/` para manutenção.

## Developer Certificate of Origin (DCO)

Este projeto usa o [Developer Certificate of Origin](https://developercertificate.org/) (DCO 1.1). Ao enviar uma contribuição, você declara que tem o direito de enviá-la sob a licença do projeto (MIT).

Para isso, assine cada commit com `-s`, que acrescenta a linha `Signed-off-by` com o nome e o e-mail configurados no Git:

```bash
npm run commit -- -s
# ou, à mão:
git commit -s -m "fix(config): resolve invalid option handling"
```

Resultado esperado no fim da mensagem do commit:

```text
Signed-off-by: Seu Nome <seu-email@exemplo.com>
```

Esqueceu de assinar? Corrija sem reescrever o histórico de outras pessoas:

```bash
# último commit
git commit --amend -s --no-edit

# vários commits da sua branch (reescreve só a sua branch, nunca a main)
git rebase --signoff origin/main
```

> A exigência de _sign-off_ ainda **não é aplicada automaticamente**. Hoje o mantenedor confere nos Pull Requests. Para automatizar, pode-se instalar o app DCO do GitHub ou criar um workflow de verificação; isso bloquearia PRs sem assinatura, inclusive os do Dependabot, que exigiriam tratamento próprio. Por isso a automação não foi habilitada sem essa decisão.

## Commits assinados

Assinar o commit (`-S`) é diferente do sign-off do DCO (`-s`): a assinatura criptográfica prova **quem** fez o commit, e o GitHub mostra o selo _Verified_. É recomendada e é a prática do mantenedor. Para contribuições externas ela é opcional.

Configuração com chave SSH (a mais simples):

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```

Depois, cadastre a **mesma chave pública** em GitHub → Settings → SSH and GPG keys → New SSH key, escolhendo o tipo **Signing Key**. Para conferir localmente: `git log --show-signature -1` (para o SSH, configure também `gpg.ssh.allowedSignersFile`).

Para assinar e fazer o sign-off juntos: `git commit -s -S -m "mensagem"`.

## Desenvolver e testar

Faça mudanças pequenas e focadas. Preserve os padrões existentes de Astro, TypeScript estrito, acessibilidade, segurança e desempenho.

Quando alterar comportamento, lógica ou dados, inclua ou atualize testes que cubram o cenário modificado. Correções de bugs devem, sempre que viável, incluir um teste que reproduza o problema antes da correção.

Mudanças exclusivamente documentais normalmente não exigem testes de código, mas a formatação e a revisão dos links continuam relevantes.

### Verificações locais

Execute as verificações adequadas ao escopo da mudança. Para a suíte principal de qualidade:

```bash
npm run quality
```

Esse comando executa ESLint, Stylelint, Prettier em modo de verificação, checagem de tipos do Astro, testes unitários, Knip e CSpell.

Outros comandos úteis:

| Comando                           | Finalidade                                       |
| --------------------------------- | ------------------------------------------------ |
| `npm run test`                    | Executa os testes unitários com Vitest.          |
| `npm run test:coverage`           | Executa os testes e gera relatório de cobertura. |
| `npm run test:e2e`                | Executa os testes de navegador com Playwright.   |
| `npx playwright install chromium` | Instala o Chromium necessário aos testes E2E.    |
| `npm run build`                   | Executa `astro check` e gera o site em `dist/`.  |
| `npm run size`                    | Verifica o orçamento de tamanho do build.        |
| `npm run check:links`             | Verifica links internos e âncoras no build.      |
| `npm run format:check`            | Verifica a formatação com Prettier.              |
| `npm run spell`                   | Verifica ortografia com CSpell.                  |

O workflow de CI também executa verificações de qualidade, build, testes E2E com axe, orçamento de tamanho, links internos e Lighthouse CI.

Não inclua arquivos gerados, credenciais, tokens, arquivos `.env`, dados pessoais ou alterações não relacionadas à proposta.

## Mensagens de commit

Os commits seguem o [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/), **em inglês**: `<type>(<scope>): <description>`. Elas alimentam o versionamento e o changelog automáticos, por isso são validadas pelo Commitlint no hook `commit-msg` e, de novo, no CI.

- **Tipos:** `feat`, `fix`, `refactor`, `perf`, `docs`, `style`, `test`, `build`, `ci`, `chore` e `revert`.
- **Escopos (opcionais):** `portfolio`, `projects`, `ui`, `components`, `terminal`, `github`, `seo`, `accessibility`, `performance`, `content`, `i18n`, `tests`, `config`, `ci`, `dependencies`, `images`, `readme` e `release`.
- **Descrição:** de 10 a 72 caracteres, no imperativo, sem ponto final e específica (`update` ou `fix` sozinhos são recusados).
- **Incompatibilidades:** use `!` depois do tipo (`feat(ui)!: ...`) ou o rodapé `BREAKING CHANGE: ...`.
- **Issues:** no rodapé, como `Closes #42`.

O assistente interativo monta tudo isso para você (`-s` acrescenta o `Signed-off-by` do DCO):

```bash
git add .
npm run commit -- -s
```

Para conferir os commits da sua branch antes de abrir a PR: `npm run commitlint`. Guia completo, com exemplos: [Commits e releases](README.md#-commits-e-releases).

## Enviar uma Pull Request

1. Revise as alterações:

   ```bash
   git status
   git diff
   ```

2. Faça commits claros e objetivos, no padrão descrito em [Mensagens de commit](#mensagens-de-commit):

   ```bash
   git add .
   npm run commit -- -s
   ```

3. Envie a branch:

   ```bash
   git push -u origin docs/readme-contributing
   ```

4. Abra uma Pull Request direcionada à branch `main`.
5. Na descrição, explique o que mudou, por que a mudança é necessária e como foi validada. Relacione a Issue correspondente, se houver.
6. Aguarde e verifique os checks automáticos. Corrija as falhas e atualize a branch da Pull Request quando necessário.

A branch `main` é protegida: mudanças devem entrar por Pull Request e cumprir as verificações obrigatórias configuradas no repositório. Não envie alterações diretamente para `main` nem tente contornar as proteções.

### Checklist para a Pull Request

- [ ] A mudança tem escopo claro e está relacionada ao objetivo descrito.
- [ ] Testes foram adicionados ou atualizados quando houve mudança de comportamento.
- [ ] As verificações locais relevantes foram executadas.
- [ ] A documentação foi atualizada, quando necessário.
- [ ] Não foram incluídos segredos, credenciais, arquivos locais ou artefatos gerados.
- [ ] Os checks da CI passaram.

## Relatar bugs e sugerir melhorias

- **Bug ou comportamento inesperado:** abra uma [Issue](https://github.com/tirolasca/Portfolio/issues) com contexto, passos para reproduzir, resultado esperado e resultado observado. Inclua informações do navegador e do ambiente quando forem relevantes.
- **Sugestão de melhoria:** abra uma Issue descrevendo o problema que a proposta resolve, o resultado esperado e, se possível, uma alternativa considerada.
- **Dúvidas gerais:** utilize as Issues para manter a discussão acessível e que pode ser pesquisado.

Não publique informações pessoais, tokens, dados privados ou detalhes que possam expor visitantes.

## Relatar vulnerabilidades

**Não abra uma Issue pública para reportar uma vulnerabilidade.** Utilize o recurso **Private Vulnerability Reporting** do GitHub:

1. Acesse a aba **Security** do repositório.
2. Abra **Advisories**.
3. Selecione **Report a vulnerability**.

Inclua, se possível, a descrição, os passos para reprodução, os componentes afetados e o impacto potencial. Consulte a [Política de Segurança](SECURITY.md) para mais informações.

## Licença

Ao enviar uma contribuição, você concorda que ela será disponibilizada sob a licença [MIT](LICENSE), nos termos dessa licença. Você mantém os direitos autorais sobre sua contribuição e concede os direitos previstos pela licença MIT para o material que enviar.

Recursos de terceiros incluídos no projeto podem possuir licenças próprias; não presuma que a licença MIT deste repositório substitui os termos desses recursos.

## Processo de releases

O projeto utiliza Semantic Versioning (SemVer), no formato `MAJOR.MINOR.PATCH`.

As versões oficiais são identificadas por tags Git no formato `vMAJOR.MINOR.PATCH`, associadas a releases do GitHub.

### Regras de versionamento

- **MAJOR:** alterações incompatíveis que exijam mudanças relevantes na utilização ou configuração do projeto.
- **MINOR:** novas funcionalidades compatíveis com a versão anterior.
- **PATCH:** correções de bugs e melhorias compatíveis.

### Publicação de uma release

A release é automatizada pelo [Release Please](https://github.com/googleapis/release-please), a partir dos Conventional Commits:

1. Ao integrar commits na `main`, o workflow `release-please.yml` abre ou atualiza o Pull Request `chore(release): X.Y.Z`, com a nova versão (`package.json` e `package-lock.json`) e o `CHANGELOG.md`.
2. O mantenedor revisa esse Pull Request e aguarda os checks obrigatórios.
3. Ao fazer o merge, o Release Please cria a tag `vX.Y.Z` e a GitHub Release com as notas da versão.
4. O workflow `release.yml` anexa à release o pacote do código-fonte, o SBOM, o `SHA256SUMS` e a atestação de proveniência.

Não crie tags nem edite a versão ou o `CHANGELOG.md` à mão: isso conflita com o Release Please. Detalhes em [`docs/releases.md`](docs/releases.md).

O projeto utiliza entrega contínua na Vercel. A publicação de uma release documenta um marco estável do projeto e não substitui o processo automatizado de deploy.

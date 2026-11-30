# Dependências

Como as dependências do projeto são escolhidas, instaladas, atualizadas e verificadas. Os comandos abaixo funcionam no repositório (Node.js 26.13 ou superior, conforme `package.json`).

## Sumário

- [Critérios de seleção](#critérios-de-seleção)
- [Instalação reprodutível](#instalação-reprodutível)
- [Atualizações com Dependabot](#atualizações-com-dependabot)
- [Vulnerabilidades com OSV-Scanner](#vulnerabilidades-com-osv-scanner)
- [Dependências não utilizadas](#dependências-não-utilizadas)
- [Dependências transitivas](#dependências-transitivas)

## Critérios de seleção

Antes de adicionar uma dependência, avalie:

1. **Necessidade:** a plataforma web ou o Astro já resolvem? Menos dependências significam menos superfície de ataque e menos JavaScript.
2. **Peso:** o orçamento de tamanho é verificado em CI por `npm run size` (veja `.size-limit.json`).
3. **Licença:** precisa ser compatível com a distribuição do site. Registre-a em [`LICENSES/`](../LICENSES/README.md) se o código ou o recurso for entregue ao navegador.
4. **Manutenção:** projeto ativo, com versões recentes e histórico de correção de vulnerabilidades.
5. **Destino:** ferramentas de build, teste e lint vão em `devDependencies`; só o que o site usa em produção fica em `dependencies`.

## Instalação reprodutível

```bash
npm ci
```

Use `npm ci` (e não `npm install`) para instalar. Ele lê o `package-lock.json` e instala exatamente as versões e os hashes de integridade registrados, falhando se o lockfile e o `package.json` divergirem. O CI usa esse comando, para que o mesmo commit gere o mesmo build.

O `package-lock.json` deve sempre ser versionado junto com mudanças no `package.json`. Só use `npm install <pacote>` para adicionar ou atualizar de propósito, e revise o diff do lockfile.

O campo `overrides` do `package.json` fixa versões mínimas de pacotes transitivos (hoje `minimatch` e o `glob` usado pelo `linkinator`) quando uma correção ainda não chegou à dependência direta.

## Atualizações com Dependabot

O arquivo [`.github/dependabot.yml`](../.github/dependabot.yml) configura duas rotinas:

| Ecossistema      | Frequência                                      | Observações                                                                                                             |
| ---------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `npm`            | Semanal (segundas, 06:00, horário de São Paulo) | Agrupa Astro, lint e formatação, testes, ferramentas de qualidade e atualizações menores/patch; limite de 5 PRs abertos |
| `github-actions` | Mensal                                          | Atualiza o SHA fixado de cada action e o comentário de versão; limite de 3 PRs                                          |

Ambos usam `cooldown` de 7 dias: uma versão só é proposta depois de uma semana publicada, o que reduz o risco de pacotes maliciosos publicados e retirados logo em seguida.

Para revisar um PR do Dependabot: confira o changelog do pacote, espere o CI passar e leia o diff do `package-lock.json`.

## Vulnerabilidades com OSV-Scanner

O workflow [`osv-scanner.yml`](../.github/workflows/osv-scanner.yml) consulta o banco [OSV](https://osv.dev/) usando o `package-lock.json`:

- **Em Pull Requests:** falha apenas se o PR introduzir uma vulnerabilidade nova.
- **Na `main` e semanalmente (segundas):** varredura completa, com resultado enviado ao Code scanning do GitHub.

Para rodar localmente, instale o [OSV-Scanner](https://google.github.io/osv-scanner/) e execute:

```bash
osv-scanner scan source --lockfile package-lock.json
```

O `npm audit` também funciona como segunda opinião: `npm audit --omit=dev` mostra apenas o que vai para produção.

## Dependências não utilizadas

O [Knip](https://knip.dev/) detecta dependências, exportações e arquivos sem uso. Ele roda no CI (`npm run knip`) e faz parte de `npm run quality`.

Para remover uma dependência:

```bash
npm run knip                 # confirma que não há uso
npm uninstall <pacote>       # atualiza package.json e lockfile
npm run quality && npm run build
```

Remova também o pacote de [`LICENSES/`](../LICENSES/README.md) se ele estava listado.

## Dependências transitivas

Cada dependência direta traz outras. Para investigar:

```bash
npm ls <pacote>              # quem exige este pacote?
npm ls --all --omit=dev      # árvore de produção
```

Cuidados:

- Uma vulnerabilidade em pacote transitivo é corrigida atualizando o pai ou, se isso não for possível ainda, com `overrides` (documente o motivo e remova quando o pai for atualizado).
- O Dependabot e o OSV-Scanner olham o lockfile completo, não só as dependências diretas.
- Scripts de instalação de pacotes rodam na máquina de quem instala; o projeto mantém o lockfile fixo e o cooldown para reduzir esse risco.

Veja também: [Segurança](security.md) e [`SECURITY.md`](../SECURITY.md).

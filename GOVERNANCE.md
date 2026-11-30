# Governança

Este documento descreve como o **Portfolio** é mantido hoje. Ele registra apenas o que existe de fato; o que é prática recomendada para o futuro aparece separado, na última seção.

## Responsabilidades atuais

O projeto é pessoal e tem um único mantenedor.

| Papel                     | Pessoa                                                    | Responsabilidades                                                                                                                                                           |
| ------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mantenedor e proprietário | Lucas Santos ([@tirolasca](https://github.com/tirolasca)) | Decisões técnicas e de conteúdo, revisão e merge de Pull Requests, triagem de Issues, tratamento de vulnerabilidades, publicação de versões e administração do repositório. |
| Contribuidores externos   | Qualquer pessoa                                           | Propõem mudanças por Issue ou Pull Request, conforme o [`CONTRIBUTING.md`](CONTRIBUTING.md). Não têm acesso de escrita.                                                     |

Não há equipe, comitê ou outros mantenedores. Os dados pessoais e profissionais exibidos no site são do próprio mantenedor, e mudanças de conteúdo dependem só dele.

## Processo de revisão e aprovação

1. Toda mudança chega por Pull Request a partir de uma branch (veja o [fluxo de alterações](README.md#-integração-contínua-e-entrega)).
2. O CI precisa passar: qualidade, testes, build e verificações de segurança ([`docs/security.md`](docs/security.md)).
3. O mantenedor revisa e faz o merge. Como há uma só pessoa com acesso, **não existe segunda revisão humana**; as verificações automatizadas (CodeQL, Gitleaks, OSV-Scanner, zizmor, Scorecard) fazem o papel de segunda camada.
4. Mudanças de segurança seguem a [`SECURITY.md`](SECURITY.md) e podem ser corrigidas de forma privada antes da divulgação.

## Acessos e permissões

- Só o mantenedor tem permissão de escrita e administração no repositório.
- Os workflows declaram permissões explícitas: `contents: read` no CI, CodeQL e Gitleaks, e `permissions: {}` no OSV-Scanner, Scorecard, ZAP e zizmor, com escopo elevado só nos jobs que precisam. As actions são fixadas por hash de commit.
- A configuração do site (`PUBLIC_CONTACT_ENDPOINT`, `PUBLIC_VITALS_URL`) fica em variáveis de ambiente do deploy, não no código, e o `.env.example` traz só os nomes. Variáveis `PUBLIC_*` são embutidas no JavaScript entregue ao navegador, então **não são segredos** e nunca devem receber credenciais (veja [`docs/configuration.md`](docs/configuration.md)).
- O deploy é feito pela Vercel; o acesso a ela é do mantenedor e não é gerenciado por este repositório.

> O `README.md` informa que a branch `main` é protegida e que Pull Requests são obrigatórias. Essas configurações ficam em **Settings** do GitHub e não são verificáveis pelo código; o mantenedor confirmou em 29/11/2026 que as configurações de segurança do repositório estão habilitadas (inclui proteção da branch e 2FA).

## Contribuições externas

- Correções, melhorias de acessibilidade, desempenho e documentação são bem-vindas.
- Mudanças grandes devem começar por uma Issue, para alinhar o escopo antes do trabalho.
- O mantenedor pode recusar mudanças que alterem a identidade visual, aumentem a superfície de ataque ou acrescentem dependências sem justificativa.
- Toda contribuição deve ter o _sign-off_ do DCO (`git commit -s`), conforme o [`CONTRIBUTING.md`](CONTRIBUTING.md#developer-certificate-of-origin-dco).

## Manutenção

O mantenedor se compromete a manter dependências e actions atualizadas por meio do Dependabot, corrigir vulnerabilidades confirmadas e manter a documentação consistente com o código. Como é um projeto pessoal, os prazos são de melhor esforço (veja os prazos da [`SECURITY.md`](SECURITY.md)).

## Evolução recomendada

Práticas que fortaleceriam a governança se o projeto crescer, ainda **não** adotadas:

- Segundo mantenedor com revisão obrigatória nos Pull Requests.
- Revisão obrigatória por outra pessoa e status checks exigidos na proteção da `main` (o GitHub não permite que o autor aprove o próprio PR sem um segundo revisor).
- Arquivo `CODEOWNERS`.
- Rodízio ou plano de sucessão para o acesso administrativo.

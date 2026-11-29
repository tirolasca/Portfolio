# Política de Segurança

## Versões com suporte

O portfólio é publicado continuamente a partir da branch `main`. **Apenas a versão da `main`** (a mesma publicada em https://lucastec.vercel.app) recebe correções de segurança. Tags e releases antigas não recebem correções.

## Reportando vulnerabilidades

A segurança do Portfolio é importante. Caso você identifique uma possível vulnerabilidade, solicitamos que não publique detalhes técnicos em Issues, Pull Requests ou discussões públicas antes que o problema seja analisado.

### Como enviar um relatório privado

O repositório disponibiliza o recurso **Private Vulnerability Reporting** do GitHub.

Para enviar um relatório:

1. Acesse https://github.com/tirolasca/Portfolio.
2. Abra a aba **Security**.
3. Acesse **Advisories**.
4. Selecione **Report a vulnerability**.
5. Preencha o formulário com os detalhes do problema.

Sempre que possível, inclua:

- Descrição da vulnerabilidade.
- Etapas para reproduzir o problema.
- Componentes ou arquivos afetados.
- Impacto potencial.
- Prova de conceito, quando disponível.

O relatório será encaminhado privadamente aos responsáveis pelo repositório. **Não envie segredos, senhas ou dados pessoais de terceiros** no relatório.

## Prazos esperados

O projeto tem um único mantenedor ([`GOVERNANCE.md`](GOVERNANCE.md)); os prazos abaixo são metas de melhor esforço, não garantias contratuais.

| Etapa                                       | Meta                                    |
| ------------------------------------------- | --------------------------------------- |
| Confirmação de recebimento                  | até 7 dias corridos                     |
| Triagem e classificação de severidade       | até 14 dias corridos após a confirmação |
| Correção de vulnerabilidade crítica ou alta | até 30 dias após a triagem              |
| Correção de severidade média ou baixa       | na próxima rodada de manutenção         |

Se um prazo não puder ser cumprido, o mantenedor avisará pelo mesmo canal privado.

## Triagem e severidade

Os relatórios são analisados para verificar validade, impacto e possibilidade de exploração. A severidade segue o [CVSS](https://www.first.org/cvss/) como referência, ajustado ao contexto de um site estático sem backend próprio nem autenticação:

| Severidade     | Exemplos neste projeto                                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Crítica / Alta | Execução de script de terceiros no site (XSS persistente ou refletido), enfraquecimento da CSP, vazamento de segredo, comprometimento da cadeia de build ou de uma dependência distribuída. |
| Média          | Falha de validação de entrada que gere comportamento inesperado, exposição de informação não sensível, cabeçalho de segurança ausente.                                                      |
| Baixa          | Problemas de configuração sem caminho de exploração claro.                                                                                                                                  |

Caso sejam necessárias informações adicionais, o contato ocorrerá pelo próprio canal privado do GitHub.

## Correção e divulgação responsável

1. A correção é desenvolvida de forma privada quando necessário (por exemplo, com GitHub Security Advisories).
2. Após o merge e o deploy, o mantenedor publica um aviso com a descrição, a versão afetada e os créditos, caso o pesquisador queira ser mencionado.
3. A correção é registrada na seção **Segurança** do [`CHANGELOG.md`](CHANGELOG.md).

Solicitamos que pesquisadores aguardem a correção antes de divulgar publicamente detalhes técnicos que permitam a exploração. Se o problema não for corrigido em 90 dias após o relatório, o pesquisador pode divulgá-lo após avisar o mantenedor.

## Comunicação de incidentes

Se um incidente de segurança afetar o site (por exemplo, comprometimento de uma dependência ou de uma conta), o mantenedor registrará o ocorrido em um aviso de segurança no repositório, com o que foi afetado, as medidas tomadas e as ações recomendadas aos visitantes.

## Escopo

Esta política se aplica ao código-fonte e aos componentes mantidos diretamente neste repositório. Serviços de terceiros usados pelo site (Vercel, Formspree, GTranslate, GitHub) devem ser reportados aos respectivos responsáveis. O projeto Mercado Livre, demonstrado no portfólio, tem repositório próprio: https://github.com/tirolasca/MercadoLivre.

## Documentação técnica

Para conhecer os mecanismos de segurança implementados no projeto, incluindo cabeçalhos HTTP, Content Security Policy, GitHub Actions e ferramentas de análise, consulte [`docs/security.md`](docs/security.md).

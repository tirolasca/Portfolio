# Changelog

Todas as alterações relevantes deste projeto são documentadas neste arquivo.

O formato segue as convenções do [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), e as versões seguem o [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado

- Seção "Métricas e Certificações" na página inicial, com os resultados do Lighthouse, o selo OpenSSF Best Practices e a nota do OpenSSF Scorecard (buscada no build, sem requisições extras no navegador).
- Selos do OpenSSF Best Practices e do OpenSSF Scorecard no `README.md`.
- Anel de progresso da leitura no botão de voltar ao topo.

- Workflow `zap.yml`: varredura passiva do OWASP ZAP no site publicado (semanal e sob demanda), com regras em `.zap/rules.tsv`.
- Selo OpenSSF Baseline (nível 1) no `README.md` e na seção de métricas.

### Corrigido

- A barra de rolagem da página não pisca mais ao chegar ao fim da página: a largura dela agora é constante, e só a cor muda ao rolar.
- Rolagem travando no iPhone: em telas de toque o vidro (`backdrop-filter`) e o fundo animado ficam mais leves, a barra de leitura e a linha do tempo animam `transform`, os pontos laterais usam `IntersectionObserver` e o parallax só roda com mouse.
- Botão de voltar ao topo: visual neon (degradê e brilho, como a barra de leitura) no anel de progresso e na seta, além de animações apenas compostas (`opacity` e `transform`), alvo de toque de 44 px no celular, foco movido ao início da página, suporte a alto contraste e à área segura de telas com entalhe.
- Descrição do projeto NEWELOG agora informa que é o Projeto Integrador do 3º semestre da FATEC.

## [1.0.0] - 2026-11-24

Primeira versão estável do portfólio.

### Adicionado

- Licença de código aberto MIT.
- Política de segurança em `SECURITY.md`, com orientações para divulgação responsável de vulnerabilidades.
- Guia de contribuição em `CONTRIBUTING.md`.
- Documentação do projeto e instruções de execução no `README.md`.
- Verificações automatizadas de segurança com CodeQL, Scorecard, OSV-Scanner e Gitleaks.
- Testes baseados em propriedades com `fast-check` para fortalecer a validação da extração de texto dos projetos.
- Workflow do Scorecard com suporte à execução manual.

### Melhorado

- Extração e normalização de texto das descrições dos projetos utilizando `parse5`.
- Processo de qualidade e validação por meio de testes automatizados e integração contínua.

---

[1.0.0]: https://github.com/tirolasca/Portfolio/releases/tag/v1.0.0

# Changelog

Todas as alterações relevantes deste projeto são documentadas neste arquivo.

O formato segue as convenções do [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), e as versões seguem o [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [1.1.0](https://github.com/tirolasca/Portfolio/compare/v1.0.3...v1.1.0) (2026-12-05)


### Adicionado

* adição do github pages e melhorias nos commits ([0b33470](https://github.com/tirolasca/Portfolio/commit/0b3347014cc4401c9c1c3b2ead1e75bf5c8f65db))
* adição do github pages e melhorias nos commits ([174e6ae](https://github.com/tirolasca/Portfolio/commit/174e6aead750b7cb1dfb3047212aaccd87b2887b))
* aprimoramento dos detalhes dos projetos ([db293ba](https://github.com/tirolasca/Portfolio/commit/db293ba78b7aa2a785a1ab64ece26a83c0e581ba))
* aprimoramento dos detalhes dos projetos ([5051ac2](https://github.com/tirolasca/Portfolio/commit/5051ac25666f5c353a537dec178784f39eaf43a3))


### Corrigido

* **ci:** harden GitHub Pages and release workflows ([5f375fd](https://github.com/tirolasca/Portfolio/commit/5f375fd0da5aed78b95f705617990c4a105c12e4))
* correção nos testes de projeto ([14bc554](https://github.com/tirolasca/Portfolio/commit/14bc554593e799e630b0b5b4b6872803090aceb6))
* remove tipo CaseStudy não utilizado ([860a3d1](https://github.com/tirolasca/Portfolio/commit/860a3d18f3726dcdab0c1a747e0dd31c82e9b5ad))

## [Não lançado]

### Adicionado

- Página de detalhes dos projetos reformulada como estudo de caso: contexto, problema, objetivos, solução, tecnologias agrupadas por categoria, arquitetura (com diagrama e módulos), desafios, resultados, demonstração e links. Seções sem dados não aparecem; categoria e situação do projeto são opcionais.
- Menu "Nesta página" com indicador da seção atual e galeria com lightbox (teclado, toque e foco devolvido), ambos carregados sob demanda.
- Estudos de caso do Mercado Livre, NEWELOG, Signa e Janosys API, escritos a partir dos READMEs dos repositórios, e dois diagramas de arquitetura em SVG.
- `docs/projetos.md`, com os campos e um modelo de preenchimento.
- Seção "Minha atuação e soft skills" (`caseStudy.contribution`), com cards de proatividade, autonomia, colaboração, entrega de resultados e outras; desafios técnicos do NEWELOG e do Signa; demonstração em todo projeto (capa com lightbox).
- Menu lateral global (pontos à direita e barra inferior no celular) lista todas as seções de cada projeto, e a coluna "Nesta página" aparece a partir de 1100 px; a barra inferior rola na horizontal e acompanha a seção atual.
- Tecnologias extras do estudo de caso agora são badges validados contra `skills.ts`.
- Seção "Métricas e Certificações" na página inicial, com os resultados do Lighthouse, o selo OpenSSF Best Practices e a nota do OpenSSF Scorecard (buscada no build, sem requisições extras no navegador).
- Selos do OpenSSF Best Practices e do OpenSSF Scorecard no `README.md`.
- Anel de progresso da leitura no botão de voltar ao topo.

- Workflow `zap.yml`: varredura passiva do OWASP ZAP no site publicado (semanal e sob demanda), com regras em `.zap/rules.tsv`.
- Selo OpenSSF Baseline (nível 1) no `README.md` e na seção de métricas.

- `GOVERNANCE.md`, com responsáveis, revisão de mudanças, acessos e evolução recomendada.
- Diretório `LICENSES/` com os textos das licenças de terceiros distribuídos (Font Awesome, Simple Icons, Inter, Chart.js, Swiper, web-vitals e Speed Insights).
- Documentação: `docs/usage.md` (guia de uso), `docs/dependencies.md`, `docs/architecture.md` (com diagramas Mermaid) e `docs/security-assessment.md` e `docs/openssf-compliance.md` (matriz de conformidade).
- `CODE_OF_CONDUCT.md`, templates de Issue e de Pull Request e o workflow `release.yml` (pacote, `SHA256SUMS` SBOM CycloneDX e atestação Sigstore ao publicar uma tag `vX.Y.Z`; ainda não executado), além de `docs/releases.md` e da seção de commits assinados no `CONTRIBUTING.md`.
- Seção sobre o DCO (`git commit -s`) no `CONTRIBUTING.md`.

### Alterado

- Orçamento de CSS do `size-limit` de 31 para 32 kB, por causa dos estilos do estudo de caso e do lightbox.
- Radar de competências: Frontend de 8,5 para 9 e DevOps de 5 para 6,5, com a evidência registrada em `src/scripts/features/swot-chart.ts`; as demais áreas ficaram iguais por falta de evidência neste repositório.
- Botão de voltar ao topo: arco neon que percorre o círculo, seta que pulsa e foco/hover mais evidentes (só `transform` e `opacity`; desligado com movimento reduzido).
- Seção de métricas: cada indicador do Lighthouse abre uma explicação em cartão (nota, o que avalia, por que não é 100 e como melhorar) por mouse, teclado e toque; o ícone do título e os ícones dos cards seguem as cores da identidade visual.
- Orçamento de CSS do `size-limit` de 30 para 31 kB, por causa dos estilos do tooltip e do botão de voltar ao topo.

### Segurança

- `SECURITY.md` ampliada com versões suportadas, prazos, classificação de severidade, divulgação responsável e comunicação de incidentes; link para `docs/security.md` corrigido (apontava para `docs/SECURITY.md`).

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

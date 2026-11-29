# Licenças de terceiros

Este diretório reúne os textos completos das licenças dos recursos de terceiros distribuídos junto com o portfólio. Cada licença foi copiada do pacote ou do arquivo que o projeto efetivamente usa; elas **não** são todas iguais.

| Recurso                | Versão verificada | Uso no projeto                                            | Licença                                               | Arquivo                                                                                           |
| ---------------------- | ----------------- | --------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Código do portfólio    | —                 | Todo o código próprio                                     | MIT                                                   | [`MIT-Portfolio.txt`](MIT-Portfolio.txt)                                                          |
| Font Awesome Free      | 7.3.1             | Subconjunto de fontes de ícones (`scripts/fa-subset.mjs`) | Ícones: CC BY 4.0 · Fontes: SIL OFL 1.1 · Código: MIT | [`FontAwesome-Free.txt`](FontAwesome-Free.txt)                                                    |
| Simple Icons           | 16.38.1           | Logos das tecnologias (`src/lib/badges.ts`)               | CC0 1.0                                               | [`CC0-1.0-SimpleIcons.md`](CC0-1.0-SimpleIcons.md) · [aviso de marcas](SimpleIcons-DISCLAIMER.md) |
| Inter                  | —                 | Fonte do site (`src/assets/fonts`)                        | SIL OFL 1.1                                           | [`Inter-OFL-1.1.txt`](Inter-OFL-1.1.txt)                                                          |
| Chart.js               | —                 | Gráfico de competências                                   | MIT                                                   | [`MIT-Chart.js.md`](MIT-Chart.js.md)                                                              |
| Swiper                 | —                 | Carrosséis                                                | MIT                                                   | [`MIT-Swiper.txt`](MIT-Swiper.txt)                                                                |
| web-vitals             | —                 | Coleta de Core Web Vitals                                 | Apache 2.0                                            | [`Apache-2.0-web-vitals.txt`](Apache-2.0-web-vitals.txt)                                          |
| @vercel/speed-insights | —                 | Medição de desempenho                                     | Apache 2.0                                            | [`Apache-2.0-vercel-speed-insights.txt`](Apache-2.0-vercel-speed-insights.txt)                    |

## Atribuição

- **Font Awesome Free** — © Fonticons, Inc. Os ícones usam CC BY 4.0, que exige atribuição: veja a seção de créditos do [`README.md`](../README.md) e o texto completo no arquivo acima.
- **Simple Icons** — dedicado ao domínio público (CC0). As marcas e logos continuam pertencendo aos seus titulares; leia o [aviso](SimpleIcons-DISCLAIMER.md).
- **Inter** — © The Inter Project Authors. A OFL 1.1 exige manter o aviso de copyright e a licença junto com a fonte.

## Manutenção

Ao adicionar ou atualizar uma dependência distribuída no site, confira o campo `license` do `package.json` dela e atualize esta tabela. Dependências usadas só em desenvolvimento (lint, testes, build) não são distribuídas e não entram aqui.

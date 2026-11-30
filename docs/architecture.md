# Arquitetura

Visão da arquitetura real do portfólio: tecnologias, organização, fluxos e integrações. Para segurança, veja [`security.md`](security.md) e [`security-assessment.md`](security-assessment.md).

## Sumário

- [Visão geral](#visão-geral)
- [Tecnologias](#tecnologias)
- [Contexto do sistema](#contexto-do-sistema)
- [Renderização](#renderização)
- [Camadas e responsabilidades](#camadas-e-responsabilidades)
- [Fluxo de dados](#fluxo-de-dados)
- [Carregamento do JavaScript](#carregamento-do-javascript)
- [Integrações externas](#integrações-externas)
- [Fluxos de navegação](#fluxos-de-navegação)

## Visão geral

Site **estático** gerado pelo [Astro](https://docs.astro.build/) com TypeScript estrito. Não há servidor próprio nem banco de dados: o HTML é gerado no build e servido pela Vercel. A interatividade roda no navegador, em módulos TypeScript carregados sob demanda.

## Tecnologias

| Área                 | Tecnologia                                                                                    | Papel                                          |
| -------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Framework            | Astro 7 (`build.format: "file"`)                                                              | Páginas, componentes e Content Collections     |
| Linguagem            | TypeScript 6                                                                                  | Scripts do navegador e utilitários de build    |
| Estilo               | CSS modular (`src/styles`)                                                                    | Tokens, temas claro e escuro, seções e efeitos |
| Gráficos e carrossel | Chart.js, Swiper                                                                              | Radar de competências e carrosséis             |
| Ícones               | Font Awesome (subconjunto) e Simple Icons                                                     | Ícones da interface e logos das tecnologias    |
| Métricas             | web-vitals, Vercel Speed Insights                                                             | Core Web Vitals                                |
| Qualidade            | ESLint, Stylelint, Prettier, Vitest, Playwright, axe, Knip, cspell, size-limit, Lighthouse CI | Verificações no CI                             |
| Hospedagem           | Vercel                                                                                        | Deploy e cabeçalhos HTTP (`vercel.json`)       |

## Contexto do sistema

```mermaid
flowchart LR
    V([Visitante]) --> S[Site estático<br/>lucastec.vercel.app]
    M([Mantenedor]) -->|Pull Request| R[(Repositório GitHub)]
    R -->|CI| CI[GitHub Actions]
    R -->|deploy da main| S
    S -->|atividade e avatar| GH[API pública do GitHub]
    S -->|tradução| GT[GTranslate / Google Tradutor]
    S -->|envio do formulário| FS[Formspree]
    S -->|métricas| VI[Vercel Speed Insights]
    S -. opcional .-> VU[Endpoint PUBLIC_VITALS_URL]
    B[Build] -->|nota do Scorecard| SC[api.scorecard.dev]
    S -->|links| PRJ[Demos dos projetos<br/>ex.: Mercado Livre no Streamlit]
```

## Renderização

- **Páginas (`src/pages`):** `index.astro` (início), `curriculo.astro` (gera `/curriculo.html`) e `projetos/[slug].astro` (uma página por projeto).
- **Conteúdo:** cada projeto é um Markdown em `src/content/projects`, validado por schema (`src/lib/project-schema.ts`). A contagem de projetos e tecnologias é derivada dos dados.
- **Build:** `npm run build` roda o gerador de subconjunto de ícones, `astro check` (tipos) e `astro build`. A nota do OpenSSF Scorecard é buscada **no build** (`src/lib/scorecard.ts`); se a API falhar, a seção mostra só o link, sem quebrar o build.
- **Layout:** `src/layouts/Base.astro` define o `<head>`, metadados, o único script inline (tema, liberado por hash na CSP) e o ponto de entrada dos scripts.

## Camadas e responsabilidades

```mermaid
flowchart TB
    subgraph Dados[Conteúdo e dados]
      C1[src/content/projects]
      C2[src/data: skills, site, metrics]
    end
    subgraph Ui[Apresentação]
      P[src/pages]
      L[src/layouts]
      K[src/components]
      ST[src/styles]
    end
    subgraph Cliente[Lógica no navegador]
      CO[scripts/core: tema, storage, http, loaders, dialog]
      F[scripts/features: terminal, contato, conquistas, GitHub...]
      E[scripts/effects: cursor, partículas, canvas]
    end
    LIB[src/lib: validação e funções puras]
    Dados --> Ui
    Ui --> Cliente
    LIB --> Ui
    LIB --> Cliente
```

| Camada           | Pasta                                                      | Responsabilidade                                                                   |
| ---------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Conteúdo e dados | `src/content`, `src/data`                                  | Texto e números do site; fonte única para contagens                                |
| Apresentação     | `src/pages`, `src/layouts`, `src/components`, `src/styles` | HTML estático e CSS; sem lógica de negócio                                         |
| Núcleo           | `src/scripts/core`                                         | Tema, armazenamento seguro, HTTP com validação, carregadores preguiçosos, diálogos |
| Funcionalidades  | `src/scripts/features`                                     | Terminal, formulário, conquistas, GitHub, voltar ao topo, radar                    |
| Efeitos          | `src/scripts/effects`                                      | Cursor, partículas, canvas e animações decorativas                                 |
| Lib              | `src/lib`                                                  | Validação (schemas, `parseScorecard`) e funções puras testáveis                    |
| Testes           | `tests`, `*.test.ts`                                       | Vitest (unitários) e Playwright com axe (E2E e acessibilidade)                     |

## Fluxo de dados

1. **Build:** Markdown dos projetos + `src/data/*` + nota do Scorecard → HTML estático.
2. **Navegador:** o HTML chega pronto; os scripts apenas acrescentam comportamento.
3. **Dados externos em tempo de execução:** respostas da API do GitHub passam por validação de schema (`src/scripts/core/github-schema.ts`) antes de serem usadas.
4. **Estado local:** preferências (tema, rascunho do formulário, conquistas) ficam em `localStorage`/`sessionStorage`, com tratamento para quando o armazenamento está bloqueado. Nenhum dado de visitante é gravado em servidor próprio.

## Carregamento do JavaScript

O `main.ts` organiza o carregamento em quatro etapas, para manter o JavaScript inicial pequeno (orçamento verificado por `npm run size`):

1. **Crítico:** tema, cursor, revelação ao rolar, abertura, navegação.
2. **Ocioso:** `deferred.ts` (efeitos, conquistas, GitHub, tradução).
3. **Por proximidade:** carrossel, constelação de habilidades e gráfico (Chart.js).
4. **Por interação:** terminal, resumo de 30 segundos, credenciais de teste e formulário de e-mail.

## Integrações externas

| Serviço                      | Uso                                                                | Quando    | Origem permitida na CSP                             |
| ---------------------------- | ------------------------------------------------------------------ | --------- | --------------------------------------------------- |
| API do GitHub                | Atividade recente e avatar                                         | Navegador | `connect-src`, `img-src`                            |
| GTranslate / Google Tradutor | Tradução PT/EN/ES                                                  | Navegador | `script-src`, `style-src`, `connect-src`, `img-src` |
| Formspree                    | Envio do formulário, se `PUBLIC_CONTACT_ENDPOINT` estiver definido | Navegador | `connect-src`                                       |
| Vercel Speed Insights        | Core Web Vitals                                                    | Navegador | `'self'` (script próprio)                           |
| `PUBLIC_VITALS_URL`          | Coleta opcional de métricas                                        | Navegador | Precisa ser adicionado à CSP se usado               |
| OpenSSF Scorecard            | Nota exibida na seção de métricas                                  | Build     | Não se aplica (servidor)                            |

Configuração das variáveis em [`configuration.md`](configuration.md).

## Fluxos de navegação

```mermaid
flowchart LR
    Inicio[/ Início /] -->|menu ou terminal| Curr[/curriculo.html/]
    Inicio -->|card de projeto| Proj[/projetos/slug/]
    Inicio -->|âncoras| Sec[Habilidades · Projetos · Métricas · Contato]
    Sec --> Form[Formulário de contato]
    Form -->|com endpoint| Envio[Formspree]
    Form -->|sem endpoint| Mailto[App de e-mail mailto:]
    Curr --> PDF[(Currículo em PDF)]
```

Veja também o [guia de utilização](usage.md).

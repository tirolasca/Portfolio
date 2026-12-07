# Estudo de caso dos projetos

Cada projeto tem uma página em `/projetos/<slug>.html`, montada a partir de um arquivo em `src/content/projects/<slug>.md`. A página só mostra o que estiver preenchido: seção sem dados não aparece, nem no menu "Nesta página". Em `npm run dev`, um aviso tracejado lista o que falta.

Regra de conteúdo: só entra informação comprovada. Métricas exigem o campo `source`.

## Campos novos (todos opcionais)

| Campo                    | Para quê                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------- |
| `category`               | `academico`, `pessoal`, `experimental` ou `profissional`                              |
| `status`                 | `concluido`, `em-desenvolvimento` ou `arquivado`                                      |
| `docs`                   | link da documentação técnica (https)                                                  |
| `ogImage`                | imagem de compartilhamento feita à mão, com **exatamente 1200×630** (veja abaixo)     |
| `caseStudy.context`      | `proposal`, `origin`, `audience`                                                      |
| `caseStudy.problem`      | `summary`, `before`, `motivation`, `needs`                                            |
| `caseStudy.objectives`   | `main`, `secondary`                                                                   |
| `caseStudy.solution`     | `summary`, `features`, `rules`, `decisions`, `differentials`                          |
| `caseStudy.extraTech`    | tecnologias fora de `TECH_LABELS`: `{ group, name }`                                  |
| `caseStudy.architecture` | `summary`, `diagram`, `modules`, `data`, `communication`, `methodology`, `versioning` |
| `caseStudy.challenges`   | lista de `{ title, problem, why, investigation, solution, learning }`                 |
| `caseStudy.results`      | `delivered`, `solved`, `improvements`, `learned`, `metrics`, `next`                   |
| `caseStudy.gallery`      | `{ image, alt, caption, kind }` com `kind` = `screenshot`, `gif`, `diagram`           |
| `caseStudy.videos`       | `{ title, url }` (abre em outra aba)                                                  |

Soft skills aceitas em `skill`: `proatividade`, `autonomia`, `colaboracao`, `entrega`, `comunicacao`, `resolucao`, `aprendizado`. Cada `text` deve descrever uma ação concreta no projeto, nunca um adjetivo solto.

### Imagem de compartilhamento (Open Graph / Twitter)

Cada página de projeto escolhe a imagem de compartilhamento nesta ordem:

1. `ogImage` do frontmatter: imagem feita à mão, que **precisa** ter 1200×630 (o build falha se tiver outro tamanho);
2. a própria capa (`image`), recortada para 1200×630, **somente** se tiver pelo menos 1200×630 e proporção entre 1,6 e 2,2 (o Astro não amplia imagens, e um recorte forte deixaria a prévia estranha);
3. a imagem institucional do site (`public/og-image.jpg`).

Os testes de SEO (`tests/seo.spec.ts`) leem as dimensões reais de cada imagem publicada.

Textos são puros (sem HTML). As tecnologias de `tech` são agrupadas sozinhas (Front-end, Back-end, Banco de dados, Infraestrutura, Testes e Outros) pelo mapa `TECH_GROUP` em `src/lib/project-schema.ts`.

## Capturas de tela e GIFs

1. Coloque as imagens em `src/assets/img/projects/<slug>/`.
2. Referencie em `caseStudy.gallery` com `image: "../../assets/img/projects/<slug>/tela.webp"` e um `alt` descritivo.
3. Capturas viram WebP otimizado; GIF e SVG são servidos como estão (GIF continua animado).

O lightbox abre pelo clique, navega com as setas do teclado ou arrastando no celular, e fecha com `Esc`.

## Modelo

```yaml
category: academico
status: em-desenvolvimento
docs: "https://github.com/usuario/repo/tree/main/docs"
caseStudy:
  context:
    proposal: ["O que a aplicação faz."]
    origin: ["Em que contexto surgiu."]
    audience: ["Quem usa."]
  problem:
    summary: ["Qual problema resolve."]
  objectives:
    main: ["Objetivo principal."]
  solution:
    summary: ["Como foi resolvido."]
  challenges:
    - title: "Título"
      problem: "Dificuldade."
      solution: "O que foi feito."
  results:
    metrics:
      - {
          label: "o que foi medido",
          value: "42",
          source: "de onde veio o número",
        }
  gallery:
    - image: "../../assets/img/projects/slug/tela.webp"
      alt: "Descrição da tela"
  contribution:
    summary: ["Papel e responsabilidades."]
    skills:
      - { skill: proatividade, text: "O que fiz por iniciativa própria." }
```

A seção "Demonstração" existe em todo projeto: mostra a capa (`image`) e, se houver, as imagens de `gallery` e os links de `videos`.

Todas as tecnologias aparecem como badge. Se um nome de `extraTech` não existir em `skills.ts`, o build falha (e o teste de integridade acusa).

Para uma seção nova, edite `CASE_SECTIONS` em `src/lib/case-study.ts` e o componente `src/components/case/CaseSections.astro`.

---
title: "Janosys API"
order: 2
icon: "fa-solid fa-database"
subtitle: "Dados do Censo 2022 de SJC em dashboards — FATEC SJC"
subtitleIcon: "fa-solid fa-building-columns"
descriptionIcon: "fa-solid fa-code-branch"
description: "Plataforma web para <strong>análise dos dados do Censo de SJC</strong>, com dashboards interativos, <strong>filtros regionais e etários</strong> e indicadores populacionais. Desenvolvida com <strong>Flask, Pandas, Plotly e Docker</strong>. Atuei como <strong>Frontend Dev</strong>, desenvolvendo a <strong>interface responsiva</strong> com <strong>HTML, CSS e JS</strong>."
image: "../../assets/img/janosys.webp"
imageAlt: "Janosys Project"
tech:
  [
    "python",
    "flask",
    "pandas",
    "plotly",
    "docker",
    "html5",
    "css3",
    "javascript",
  ]
demo: "https://janosysapi1.vercel.app"
repo: "https://github.com/janosystime/Janosys-Project.git"
category: academico
status: concluido
caseStudy:
  context:
    proposal:
      - "Página para visualizar e interpretar, por meio de gráficos, os dados do Censo 2022 de São José dos Campos (SP)."
    origin:
      - "Projeto Integrador (API) do 1º semestre de DSM na Fatec São José dos Campos."
    audience:
      - "Agentes públicos, como o secretário municipal de planejamento urbano, para apoiar decisões."
      - "Sociedade civil e moradores, para consulta."
  problem:
    summary:
      - "Era preciso transformar os dados do Censo 2022 da cidade em uma ferramenta de consulta visual que ajudasse a decidir onde aplicar recursos."
    needs:
      - "Filtrar por região e por faixa etária."
      - "Medir a demanda da população idosa e da infantil."
      - "Identificar as regiões com maior crescimento populacional."
  objectives:
    main:
      - "Permitir visualizar e interpretar os dados do Censo por gráficos."
      - "Apoiar a tomada de decisão de agentes públicos."
    secondary:
      - "Facilitar a consulta por moradores."
  solution:
    summary:
      - "Painéis de dados interativos com filtros, feitos em Flask, Pandas e Plotly."
    features:
      - "Painéis de dados do Censo"
      - "Filtro por região e por faixa etária"
      - "Gráficos dinâmicos de população idosa e infantil"
      - "Gráficos de crescimento populacional por região"
  extraTech:
    - { group: infra, name: "AWS" }
    - { group: tooling, name: "Jira" }
    - { group: tooling, name: "Figma" }
    - { group: tooling, name: "GitHub" }
  architecture:
    summary:
      - "Back-end em Python com Flask, tratamento de dados com Pandas, gráficos com Plotly e interface em HTML, CSS e JavaScript. Minha atuação foi como Frontend Dev, na interface responsiva."
    methodology:
      - "Scrum: backlog do produto, três sprints e a Feira de Soluções, com DoR e DoD definidos."
  contribution:
    summary:
      - "Atuei como Frontend Dev, desenvolvendo a interface responsiva em HTML, CSS e JavaScript que exibe os dashboards do Censo."
    skills:
      - {
          skill: colaboracao,
          text: "Entreguei a interface que consome o back-end em Flask e exibe os gráficos em Plotly, dentro de um time Scrum com backlog, DoR e DoD.",
        }
      - {
          skill: entrega,
          text: "Três sprints e a Feira de Soluções finalizadas.",
        }
  results:
    delivered:
      - "Três sprints e a Feira de Soluções finalizadas, conforme o registro do repositório."
    metrics:
      - {
          label: "histórias de usuário no backlog",
          value: "7",
          source: "README do repositório",
        }
---

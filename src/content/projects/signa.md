---
title: "Signa"
order: 9
icon: "fa-solid fa-file-shield"
subtitle: "Gestão e correlação de normas aeronáuticas — parceria com a Akaer"
subtitleIcon: "fa-solid fa-plane"
descriptionIcon: "fa-solid fa-code"
description: "Plataforma web desenvolvida no <strong>2º semestre de DSM (FATEC SJC)</strong>, em parceria com a <strong>Akaer</strong>, para <strong>gestão e correlação de normas aeronáuticas</strong>. Possui busca, filtros, catálogo de peças, aprovação de normas e histórico de alterações, com <strong>três níveis de acesso</strong>."
image: "../../assets/img/signa.webp"
imageAlt: "Signa"
tech:
  [
    "react",
    "typescript",
    "css3",
    "javascript",
    "html5",
    "vite",
    "prisma",
    "mysql",
    "docker",
  ]
demo: "https://janosys-aeroespacial.vercel.app"
repo: "https://github.com/janosystime/Janosys-Project-1-Akaer"
demoIcon: "fa-solid fa-arrow-up-right-from-square"
credentials:
  - label: "Administrador"
    user: "admin"
    password: "123"
  - label: "Checker"
    user: "checker"
    password: "123"
  - label: "Usuário"
    user: "usuario"
    password: "123"
category: academico
status: concluido
caseStudy:
  context:
    proposal:
      - "Plataforma web com diferentes níveis de permissão para centralizar, organizar e correlacionar requisitos normativos aeronáuticos."
    origin:
      - "Idealizada pela Fatec São José dos Campos e seus alunos no 2º semestre de DSM, com a Akaer, empresa de engenharia aeroespacial e defesa da região, no papel de cliente."
    audience:
      - "Administradores, engenheiros, operadores e Checkers."
  problem:
    summary:
      - "O desafio era reunir em um só lugar as normas aeronáuticas, permitir encontrá-las e correlacioná-las com peças, e manter o histórico das versões e das alterações no sistema."
  objectives:
    main:
      - "Filtrar e buscar normas."
      - "Manter o histórico das versões das normas e das alterações feitas no sistema."
    secondary:
      - "Controlar o acesso por nível de usuário."
  solution:
    summary:
      - "Aplicação web em React com catálogo de normas e peças, fluxo de aprovação e rastreabilidade das alterações."
    features:
      - "Gestão de normas e de peças, com visualização das peças de cada norma"
      - "Filtros por órgão, código, categoria, palavra-chave e norma pública ou privada"
      - "Solicitação de novas normas e aprovação ou reprovação por Checker"
      - "Favoritos para acesso rápido"
      - "Histórico de alterações com autoria"
      - "Gestão de usuários e permissões"
    rules:
      - "Operador solicita novas normas; Checker aprova ou reprova."
      - "Cada alteração em uma norma registra quem a fez."
  extraTech:
    - { group: backend, name: "Node.js" }
    - { group: infra, name: "AWS" }
    - { group: tooling, name: "Jira" }
    - { group: tooling, name: "Figma" }
    - { group: tooling, name: "GitHub" }
  architecture:
    summary:
      - "Aplicação web com front-end em React e back-end em Node.js com Prisma e MySQL."
    methodology:
      - "Scrum: backlog do produto, três sprints e a Feira de Soluções, com DoR e DoD definidos."
    versioning:
      - "Branches main (produção), dev (integração), docs/, dev/back- e dev/front-."
  challenges:
    - title: "Normas de vários órgãos reguladores no mesmo catálogo"
      problem: "O catálogo precisava abranger normas de vários órgãos, como ANAC, FAA, EASA, ICAO, DoD, SAE, ISO e AKAER."
      solution: "Fluxo de criação em várias etapas no modal, listagem em cards e confirmação antes de excluir."
    - title: "Consultar o conteúdo da norma sem sair da tela"
      problem: "A consulta de imagens e PDFs da norma não deveria tirar a pessoa da tela do sistema."
      solution: "Visualizador de imagens em lightbox, visualizador de PDF embutido e nota técnica em destaque com filtro."
  contribution:
    summary:
      - "Atuei no front-end em React, construindo e evoluindo o componente Biblioteca, o catálogo de normas do sistema, em parceria com a Akaer."
    skills:
      - {
          skill: proatividade,
          text: "Evoluí a Biblioteca além do cadastro básico, com visualizador de imagens (lightbox), visualizador de PDF dentro da página e nota técnica em destaque com filtro.",
        }
      - {
          skill: autonomia,
          text: "Conduzi o componente do início ao fim: fluxo de criação em várias etapas, listagem em cards, confirmação de exclusão e suporte a vários órgãos reguladores.",
        }
      - {
          skill: colaboracao,
          text: "Trabalhei em equipe com Scrum, DoR e DoD, cliente real (Akaer) e fluxo de branches com main, dev e dev/front-.",
        }
      - {
          skill: entrega,
          text: "Sprints 1, 2 e 3 concluídas, conforme o registro do repositório.",
        }
  results:
    delivered:
      - "Sprints 1, 2 e 3 concluídas, conforme o registro do repositório."
    metrics:
      - {
          label: "histórias de usuário no backlog",
          value: "21",
          source: "README do repositório",
        }
---

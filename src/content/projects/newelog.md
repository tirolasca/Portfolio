---
title: "NEWELOG"
order: 11
icon: "fa-solid fa-truck-fast"
subtitle: "Gestão de frota e operação logística em microsserviços"
subtitleIcon: "fa-solid fa-chart-line"
descriptionIcon: "fa-solid fa-code"
description: "Sistema de <strong>gestão e operação logística</strong>, desenvolvido no Projeto Integrador do <strong>3º semestre</strong> da <strong>FATEC</strong> para a <strong>NEWE</strong>. Utiliza arquitetura de <strong>microsserviços</strong> com <strong>React, TypeScript, Java, Spring Boot e PostgreSQL</strong>. Inclui painel financeiro, motoristas, ranking e importação de manifestos CSV."
image: "../../assets/img/newelog.webp"
imageAlt: "Painel financeiro do NEWELOG, sistema de gestão de frota"
tech:
  [
    "react",
    "typescript",
    "vite",
    "java",
    "springboot",
    "postgresql",
    "jwt",
    "microsservios",
    "css3",
    "docker",
  ]
demo: "https://newelog.vercel.app"
repo: "https://github.com/Koitech-Log/Koitech-Log-3DSM-Newelog"
demoIcon: "fa-solid fa-arrow-up-right-from-square"
credentials:
  - label: "Administrador"
    user: "admin@newelog.com"
    password: "admin123"
category: academico
status: concluido
docs: "https://github.com/Koitech-Log/Documentos"
caseStudy:
  context:
    proposal:
      - "Sistema de controle, visualização e gamificação sobre os motoristas agregados, para acompanhar viagens, disponibilidade, custos e rentabilidade."
    origin:
      - "Projeto Integrador do 3º semestre de DSM na Fatec São José dos Campos, feito pela equipe Koitech-Log para a NEWE Logística Integrada, que atuou como cliente."
    audience:
      - "Gestores e operadores da frota."
  problem:
    summary:
      - "A transportadora tinha dificuldade para acompanhar de forma organizada a disponibilidade e o desempenho dos motoristas agregados."
    before:
      - "Sem visão centralizada de viagens, custos, valores de frete e rentabilidade."
    motivation:
      - "Identificar os motoristas mais disponíveis e as operações com melhores resultados financeiros."
  objectives:
    main:
      - "Centralizar as informações dos motoristas."
      - "Acompanhar viagens, disponibilidade, custos e rentabilidade."
    secondary:
      - "Gerar indicadores e rankings para escolher motoristas em novas operações."
  solution:
    summary:
      - "Sistema em microsserviços divididos por capacidade de negócio, com front-end web que chama cada serviço."
    features:
      - "Cadastro de motoristas e veículos, com painel de disponibilidade"
      - "Importação de manifestos e de veículos por CSV, com validação e resumo"
      - "Dashboard financeiro com rentabilidade média e filtro por mês"
      - "Login com perfis de Gestor e Operador"
      - "Ranking mensal de motoristas e veículos"
    rules:
      - "O ranking valoriza viagens para SP e limita as viagens por mês."
      - "Rentabilidade média é a rentabilidade total dividida pelo número de viagens."
    decisions:
      - "Um serviço por capacidade de negócio, cada um no próprio repositório, reunidos como git submodules."
      - "JWT (HS256) emitido pelo auth-service e validado por todos os serviços de backend."
      - "O ranking-service não tem banco próprio e lê as viagens do motoristas-service."
  extraTech:
    - { group: backend, name: "Spring Security" }
    - { group: database, name: "Flyway" }
    - { group: infra, name: "GitHub Actions" }
  architecture:
    summary:
      - "Quatro serviços de backend em Java 21 e Spring Boot 3.5 e um front-end em React. O front-end chama cada serviço diretamente."
    diagram:
      image: "../../assets/img/cases/newelog-arquitetura.svg"
      alt: "Diagrama: o front-end chama os serviços de autenticação, motoristas, manifesto e ranking; manifesto e ranking consultam o serviço de motoristas."
      caption: "Serviços, portas e dependências do NEWELOG."
    modules:
      - {
          name: "auth-service",
          role: "Login, emissão de JWT e gestão de usuários.",
          detail: "Porta 8082",
        }
      - {
          name: "motoristas-service",
          role: "Motoristas, veículos, viagens, dashboard financeiro e rentabilidade.",
          detail: "Porta 8080",
        }
      - {
          name: "manifesto-service",
          role: "Importação de CSV de manifestos e veículos.",
          detail: "Porta 8081",
        }
      - {
          name: "ranking-service",
          role: "Pontuação e ranking mensal de motoristas e veículos.",
          detail: "Porta 8083",
        }
      - {
          name: "frota-web",
          role: "Interface em React, TypeScript e Vite.",
          detail: "Porta 5173",
        }
    data:
      - "PostgreSQL 16 com migrations Flyway nos serviços de autenticação e de motoristas."
    communication:
      - "O manifesto-service valida e cadastra os dados por meio do motoristas-service."
      - "O ranking-service lê as viagens do mês no motoristas-service."
      - "Todos os serviços usam o mesmo JWT_SECRET para validar o token."
    methodology:
      - "Sprints de cerca de três semanas, com backlog do produto, DoR e DoD documentados no repositório Documentos."
    versioning:
      - "Fluxo feature/* → develop → main, com Pull Request."
      - "Repositório principal reúne os serviços como git submodules."
  challenges:
    - title: "Importar o manifesto real em CSV, não em XML"
      problem: "O protótipo de referência importava manifesto em XML, mas o manifesto real é um CSV com colunas específicas."
      solution: "O ExtratorManifestoCsvService passou a ser usado no fluxo, com tratamento de erros e CORS no manifesto-service, e a tela de importação do front lê CSV. Os motoristas novos são cadastrados automaticamente e a tela mostra só os que foram adicionados."
    - title: "Reimportar o mesmo manifesto sem duplicar dados"
      problem: "Importar o mesmo arquivo de novo poderia repetir motoristas e viagens."
      solution: "O cadastro faz upsert por CPF, atualizando nome, placa e status de quem já existe, e uma viagem com a mesma data e o mesmo valor de frete para o mesmo motorista é tratada como a mesma. O fluxo reaproveita os endpoints validar-manifesto e de cadastro, sem endpoint novo em lote."
    - title: "Dados que o CSV não traz"
      problem: "O CSV do manifesto não informa origem nem destino da viagem."
      solution: "A origem é fixa em São José dos Campos e o destino vem do cadastro já existente no motoristas-service."
  contribution:
    summary:
      - "Atuei no front-end (frota-web) e nos serviços de backend, principalmente na importação de manifestos CSV, e no redesign da página de Ranking, integrando interface e serviços."
    skills:
      - {
          skill: proatividade,
          text: "Fechei o fluxo de importação de ponta a ponta, do extrator de CSV no backend à tela no front, com tratamento de erros e CORS, e antecipei a checagem de viagens duplicadas para a reimportação não gerar dados repetidos.",
        }
      - {
          skill: autonomia,
          text: "Defini as regras do fluxo com autonomia: CSV no lugar de XML, origem fixa em São José dos Campos, destino vindo do cadastro e upsert por CPF, sempre reaproveitando os endpoints existentes.",
        }
      - {
          skill: colaboracao,
          text: "Trabalhei em equipe, com serviços em repositórios separados, backlog compartilhado e fluxo feature, develop e main com Pull Request. No redesign do Ranking, atuei somente na branch develop, preservando a integração com os demais serviços.",
        }
      - {
          skill: entrega,
          text: "Sprints 1, 2 e 3 concluídas. Entreguei implementações reais, sem dados fictícios, mantendo a integração entre os serviços e respeitando preferências de acessibilidade, como prefers-reduced-motion.",
        }
  results:
    delivered:
      - "Sprint 1: carga inicial e CRUD de motoristas, painel de disponibilidade e upload de manifesto."
      - "Sprint 2: login e perfis, dashboard financeiro com rentabilidade média e filtro por mês, e cadastro de veículos por CSV."
      - "Sprint 3: gestão de usuários e perfis com histórico, regras de valorização de rotas e ranking mensal."
    metrics:
      - {
          label: "serviços (4 de backend e 1 de front-end)",
          value: "5",
          source: "README do repositório principal",
        }
---

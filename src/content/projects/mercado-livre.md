---
title: "Mercado Livre"
order: 10
icon: "fa-solid fa-store"
subtitle: "Marketplace com persistência poliglota em quatro bancos"
subtitleIcon: "fa-solid fa-database"
descriptionIcon: "fa-solid fa-code"
description: "Projeto de e-commerce desenvolvido em <strong>Python</strong>, explorando bancos de dados <strong>MongoDB, Redis, Cassandra e Neo4j</strong>. Possui interface em <strong>Streamlit</strong>, visualizações de dados e recursos de diagnóstico, aplicando diferentes modelos de persistência. Sem login, a demonstração abre como <strong>visitante</strong> (somente leitura)."
image: "../../assets/img/mercadolivre.webp"
imageAlt: "Plataforma Mercado Livre desenvolvida em Python"
tech: ["python", "streamlit", "mongodb", "redis", "cassandra", "neo4j"]
demo: "https://mercadolivrebr.streamlit.app"
repo: "https://github.com/tirolasca/MercadoLivre"
category: academico
status: concluido
docs: "https://github.com/tirolasca/MercadoLivre/tree/main/docs"
caseStudy:
  context:
    proposal:
      - "Aplicação que simula o núcleo de um marketplace, com duas interfaces independentes, terminal (CLI) e web (Streamlit), e persistência poliglota: cada banco é escolhido pelo tipo de dado e pelas consultas que precisa atender."
    origin:
      - "O projeto surgiu nas atividades de Banco de Dados Não Relacional da Fatec São José dos Campos: o mesmo domínio de marketplace foi modelado em MongoDB e depois levado para Redis, Cassandra e Neo4j."
    audience:
      - "Uso acadêmico: o repositório traz um guia de apresentação e um roteiro de demonstração."
      - "Quem explora a demonstração online como visitante, em modo somente leitura."
  problem:
    summary:
      - "Catálogo e pedidos, sessões e cache, histórico de compras e relações entre compradores, produtos e vendedores combinam melhor com modelos de banco diferentes. O projeto coloca essa ideia em prática."
    needs:
      - "Manter o estoque consistente quando há pedidos simultâneos."
      - "Expirar sessões e limitar tentativas inválidas de login."
      - "Consultar o histórico de compras por usuário e por categoria."
      - "Percorrer as relações entre comprador, compra, produto e vendedor."
  objectives:
    main:
      - "Demonstrar a persistência poliglota com MongoDB, Redis, Cassandra e Neo4j."
      - "Oferecer CLI e web sobre as mesmas regras de negócio."
    secondary:
      - "Visualizar dados e relações em dashboard e grafo."
      - "Diagnosticar conexões, disponibilidade e latência dos bancos."
  solution:
    summary:
      - "MongoDB guarda catálogo, usuários, vendedores, favoritos e pedidos. Redis cuida de sessões, proteção de login e cache. Cassandra guarda o histórico de compras. Neo4j mantém o grafo de relacionamentos."
    features:
      - "CRUD de usuários, vendedores e produtos, favoritos, pedidos e controle de estoque"
      - "Busca, filtros, exportação em CSV e consulta de endereço pelo CEP"
      - "Login com sessão por TTL deslizante e proteção contra força bruta"
      - "Histórico de compras por categoria e por usuário"
      - "Exploração do grafo de compras e diagnóstico das conexões"
    rules:
      - "A baixa de estoque só acontece se houver quantidade disponível."
      - "Cinco tentativas inválidas de login bloqueiam o acesso temporariamente."
      - "Visitante só lê; usuário compra em seu nome; administrador gerencia."
    decisions:
      - "Conexões sob demanda: importar um módulo não abre conexão com todos os bancos."
      - "A aplicação inicia mesmo com algum banco indisponível."
      - "Credenciais ficam em .env local ou nos Secrets do Streamlit."
      - "Compra no Neo4j em uma única transação, e cargas com MERGE não duplicam dados."
    differentials:
      - "Mesmas regras de negócio na CLI e na web."
      - "Autorização conferida no servidor, não só na interface."
      - "Dados pessoais mascarados no modo de demonstração."
  extraTech:
    - { group: tooling, name: "pytest" }
    - { group: tooling, name: "Fakeredis" }
    - { group: tooling, name: "Mongomock" }
    - { group: other, name: "PyVis" }
  architecture:
    summary:
      - "A aplicação tem quatro camadas: interface (CLI e páginas Streamlit), núcleo de negócio, serviços web e conexões com os bancos."
    diagram:
      image: "../../assets/img/cases/mercadolivre-arquitetura.svg"
      alt: "Diagrama: CLI e web usam o núcleo de negócio, que acessa MongoDB, Redis, Cassandra e Neo4j por uma camada de conexões."
      caption: "Duas interfaces sobre o mesmo núcleo de negócio."
    modules:
      - { name: "Interface", role: "Menus no terminal e páginas Streamlit." }
      - {
          name: "Núcleo de negócio",
          role: "Regras e operações de cada banco, reutilizadas pela CLI e pela web.",
        }
      - {
          name: "Serviços web",
          role: "Autenticação, autorização e tratamento de erros.",
        }
      - {
          name: "Conexões",
          role: "Criação e reutilização dos clientes de banco, com configuração central.",
        }
    data:
      - "MongoDB: usuários com endereços e favoritos embutidos, vendedores, produtos e pedidos; valores em Decimal128 e índices únicos para CPF, CNPJ e nome da loja."
      - "Redis: chaves de sessão, contador de falhas de login e itens temporários do fluxo de cache."
      - "Cassandra: tabelas modeladas por consulta, como produto_por_categoria e compra_por_usuario."
      - "Neo4j: nós Usuario, Vendedor, Produto, Categoria e Compra, com restrições de unicidade."
    communication:
      - "A web chama serviços que usam o mesmo núcleo da CLI."
  challenges:
    - title: "Estoque consistente com pedidos simultâneos"
      problem: "Pedidos ao mesmo tempo poderiam vender mais unidades do que existem."
      solution: "A atualização no MongoDB só baixa o estoque se houver quantidade disponível. Se a gravação do pedido falhar depois da baixa, o código desfaz a alteração."
    - title: "Sessões que expiram sem derrubar quem está ativo"
      problem: "A sessão precisa expirar sozinha, mas continuar valendo enquanto a pessoa usa o sistema."
      solution: "Sessões no Redis com TTL renovado a cada ação válida. Falhas de login são contadas por e-mail, com bloqueio temporário."
    - title: "Cassandra sem junções"
      problem: "O histórico de compras tem consultas previsíveis, mas o Cassandra não faz junções."
      solution: "Os dados são repetidos em tabelas diferentes, cada uma para uma consulta. Operações relacionadas usam BatchStatement e instruções preparadas."
    - title: "Testar bancos sem acessar os serviços reais"
      problem: "Os testes não podem depender de MongoDB, Redis, Astra DB e AuraDB reais."
      solution: "A suíte usa pytest com fakeredis e mongomock, e testes de página com streamlit.testing. Cassandra e Neo4j não têm simulador equivalente: os testes cobrem a lógica e a geração das consultas, e a validação nos serviços reais continua manual."
  contribution:
    summary:
      - "Projeto acadêmico de persistência poliglota: modelei o mesmo marketplace em quatro bancos e construí a CLI, a interface web, os testes e a documentação de deploy."
    skills:
      - {
          skill: proatividade,
          text: "Fui além do exercício: transformei a CLI em duas interfaces, CLI e web, com papéis de visitante, usuário e administrador e demonstração somente leitura publicada.",
        }
      - {
          skill: autonomia,
          text: "Conduzi todas as etapas, de auditoria e planejamento a infraestrutura, serviços, interface, testes, deploy e documentação.",
        }
      - {
          skill: entrega,
          text: "O mesmo domínio foi entregue em MongoDB, Redis, Cassandra e Neo4j, com testes automatizados e guia de deploy gratuito.",
        }
      - {
          skill: aprendizado,
          text: "Estudei a modelagem de cada tipo de banco: documentos, chave-valor, colunas largas e grafos.",
        }
  results:
    delivered:
      - "CLI com menus interativos para os quatro bancos"
      - "Interface web com dashboard, páginas de gestão, autenticação e visualização do grafo"
      - "Demonstração online com acesso de visitante somente leitura"
      - "Testes automatizados de configuração, autenticação, componentes, páginas e serviços da web"
---

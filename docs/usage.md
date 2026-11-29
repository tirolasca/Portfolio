# Guia de utilização

Guia prático para explorar o portfólio em https://lucastec.vercel.app. Tudo aqui funciona por mouse, teclado e toque.

## Sumário

- [Navegar pelo site](#navegar-pelo-site)
- [Alternar o tema](#alternar-o-tema)
- [Alterar o idioma](#alterar-o-idioma)
- [Terminal interativo](#terminal-interativo)
- [Projetos, conquistas e competências](#projetos-conquistas-e-competências)
- [Métricas e certificações](#métricas-e-certificações)
- [Formulário de contato](#formulário-de-contato)
- [Voltar ao topo](#voltar-ao-topo)
- [Atalhos de teclado](#atalhos-de-teclado)

## Navegar pelo site

O menu do cabeçalho leva a **Início**, **Currículo** e **Contato**. A página inicial reúne as seções de habilidades, projetos, métricas e contato; a página [Currículo](https://lucastec.vercel.app/curriculo.html) tem linha do tempo e opção de baixar o PDF. Em telas pequenas o menu aparece como barra de navegação móvel. Os pontos laterais indicam a seção visível e permitem pular para outra.

## Alternar o tema

Use o botão de tema (ícone de lua ou sol) no cabeçalho. Ele alterna entre claro e escuro, e a escolha fica salva no navegador. Na primeira visita o site abre no tema claro; o tema escuro só é aplicado depois que você o escolhe.

## Alterar o idioma

O seletor de idioma, ao lado dos ícones do cabeçalho, oferece **Português**, **English** e **Español**. A tradução usa o widget GTranslate (Google Tradutor), então é automática. O texto original é em português, e traduções automáticas podem ter imprecisões.

## Terminal interativo

Abra pelo ícone de terminal do cabeçalho. Digite `help` (ou `ajuda`) para listar os comandos. Os principais:

| Comando                       | O que faz            |
| ----------------------------- | -------------------- |
| `sobre` / `about`             | Resumo sobre o autor |
| `skills` / `habilidades`      | Habilidades          |
| `projetos` / `projects`       | Projetos             |
| `experiencia` / `timeline`    | Linha do tempo       |
| `swot`                        | Radar e análise SWOT |
| `contato` / `contact`         | Abre o contato       |
| `curriculo` / `resume` / `cv` | Currículo            |
| `github`                      | Resumo do GitHub     |
| `tema` / `theme`              | Alterna o tema       |
| `matrix`                      | Efeito Matrix        |
| `whoami`, `date`, `clear`     | Utilitários          |

Feche com `Esc` ou pelo botão de fechar. O terminal tem comandos secretos, que contam como conquistas.

## Projetos, conquistas e competências

- **Projetos:** cada card mostra tecnologias, link de demonstração e repositório. Há uma página própria em `/projetos/<nome>`. Clicar em uma habilidade destaca os projetos que a usam.
- **Credenciais de teste:** projetos que têm área restrita exibem um botão **Credenciais de teste**, com botões de copiar.
- **Conquistas:** o ícone de troféu abre o painel de conquistas desbloqueadas e bloqueadas.
- **Competências:** o gráfico de radar (SWOT) e as habilidades ficam na página inicial.
- **Resumo de 30 segundos:** botão que monta um resumo da página.

## Métricas e certificações

A seção **Métricas e Certificações** da página inicial mostra as pontuações do Lighthouse, o selo OpenSSF Best Practices e a nota do OpenSSF Scorecard. Cada selo é um link para a fonte da medição. Passe o mouse, foque com o teclado (`Tab`) ou toque em um indicador do Lighthouse para ler o que ele mede e, quando a nota não é 100, o que se sabe sobre o motivo; `Esc` fecha a explicação.

## Formulário de contato

Em **Contato**, escolha o envio de mensagem e preencha nome, e-mail e mensagem (até 2000 caracteres). O rascunho é guardado enquanto você escreve. Se o site tiver um endpoint de envio configurado, a mensagem é enviada diretamente; caso contrário, o botão abre o seu app de e-mail. Há um campo oculto anti-spam; não o preencha.

## Voltar ao topo

Depois de rolar pelo menos 300 px (ou meia altura da tela, o que for maior), aparece o botão de voltar ao topo no canto da tela. O anel ao redor dele mostra o progresso da leitura. Ao ativá-lo, a página volta ao início e o foco do teclado vai para o começo, sem animação de rolagem se você prefere movimento reduzido. Em telas com rodapé visível, o botão sobe para não cobri-lo.

## Atalhos de teclado

| Tecla               | Ação                                                  |
| ------------------- | ----------------------------------------------------- |
| `?`                 | Abre o painel de conquistas (fora de campos de texto) |
| `Tab` / `Shift+Tab` | Navega entre os elementos                             |
| `Esc`               | Fecha terminal, modais e painéis                      |

Veja também: [Arquitetura](architecture.md), [Configuração](configuration.md) e o [README](../README.md).

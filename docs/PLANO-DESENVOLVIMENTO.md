# Plano de desenvolvimento por etapas

O desenvolvimento será incremental. A versão `v1.0.0-prototipo` permanece disponível para comparação durante todo o projeto, e nenhuma etapa deve misturar mudanças estruturais com várias alterações pedagógicas sem validação intermediária.

## Etapa 0 Organização e publicação

**Objetivo:** publicar a versão estável atual sem modificar o protótipo.

Entregas:

- repositório Git isolado nesta pasta;
- branch principal chamada `main`;
- tag `v1.0.0-prototipo` no marco original;
- documentação de requisitos, fluxo de contribuição e modelo de pull request;
- definição do nome, proprietário e visibilidade do repositório remoto.

Critério de aceite: o protótipo aberto a partir do repositório deve ser idêntico à versão preservada.

## Etapa 1 Base do aplicativo Android

**Requisitos relacionados:** RNF10.

Entregas propostas:

- configurar Node.js e o gerenciador de pacotes;
- adicionar uma ferramenta de build web e o contêiner Android;
- criar os comandos de desenvolvimento, sincronização e geração do APK;
- configurar integração contínua para testes e APK de depuração;
- manter os ativos e o comportamento visual existentes durante a migração.

Critério de aceite: gerar e instalar um APK de depuração que reproduza o protótipo atual em um tablet Android.

## Etapa 2 Arquitetura de conteúdo e navegação

**Requisitos relacionados:** RF2, RF6, RF7, RNF11, RF12, RF13 e RF14.

Entregas propostas:

- trocar turmas por categorias temáticas;
- criar o cadastro extensível de categorias, projetos, modos e passos;
- corrigir a ordem de apoio dos três modos;
- mostrar a quantidade real de passos antes do início;
- introduzir uma montagem curta para familiarização;
- revisar capa e linguagem sem adicionar autenticação.

Critério de aceite: o estudante escolhe uma categoria, um projeto e um modo, vê o total correto de passos e acessa a prévia antes de montar.

## Etapa 3 Experiência do passo a passo

**Requisitos relacionados:** RF1, RF3, RF4, RF5, RNF8, RNF9 e RNF17.

Entregas propostas:

- reorganizar cada tela em duas colunas;
- criar o progresso por miniaturas numeradas;
- permitir retorno apenas às etapas já visitadas;
- adicionar swipe horizontal sem remover os botões visíveis;
- ajustar transições, feedback visual e som;
- consolidar tokens de cor, tipografia, espaçamento e foco.

Critério de aceite: a montagem pode ser concluída por toque ou swipe, com progresso compreensível, retorno seguro e poucos elementos por tela.

## Etapa 4 Peças encaixes e controles de visualização

**Requisitos relacionados:** RF15, RF16, RNF18, RF19, RF20, RF21 e RF22.

Entregas propostas:

- criar checklist de preparação;
- repetir visualmente as quantidades;
- revisar imagens com as peças físicas;
- destacar furos e peças ativas;
- representar mudanças de posição e orientação;
- implementar ampliação por toque;
- permitir mostrar ou ocultar legendas.

Critério de aceite: o estudante identifica o componente, sua quantidade, o ponto de encaixe e a posição final sem perder o estado da atividade.

## Etapa 5 Validação e versão candidata

**Requisitos relacionados:** todos.

Entregas propostas:

- testes funcionais automatizados dos fluxos críticos;
- testes de acessibilidade e redução de movimento;
- validação em diferentes resoluções de tablet;
- nova rodada curta com especialistas e público-alvo;
- correção dos achados e geração do APK candidato.

Critério de aceite: todos os requisitos de prioridade alta estão atendidos, os requisitos médios possuem decisão registrada e o APK é executado nos tablets da instituição.

## Fluxo recomendado para cada requisito

1. Criar uma issue com o ID e os critérios de aceite.
2. Criar uma branch curta a partir de `develop`, por exemplo `feat/rf03-progresso-miniaturas`.
3. Implementar somente o recorte aprovado.
4. Registrar evidências de teste no pull request.
5. Revisar a alteração comparando-a com `v1.0.0-prototipo` quando houver impacto visual.
6. Integrar em `develop` e promover para `main` apenas uma versão validada.

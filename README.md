# Projeto APK Robótica

Aplicativo de apoio a estudantes com TEA e TDAH durante atividades de robótica educacional. A interface é projetada para tablets Android em orientação horizontal e apresenta montagens em etapas visuais.

## Estado atual

O protótipo utiliza React e TypeScript, com integração Android pelo Capacitor. A interface original permanece preservada pela tag `v1.0.0-prototipo`.

Versão estável atual: tag **`estavel-2026-11-18`**, com `main` e `develop`
sincronizadas após as verificações. A versão interna do aplicativo continua
**1.1.0**; a tag `v1.1.0` preserva uma base estável anterior.
Este marco permite continuar o desenvolvimento e os testes na instituição,
sem indicar que todos os requisitos ou a validação pedagógica foram concluídos.
O Disco de Newton possui 55 passos no Modo 1, 29 no Modo 2 e 16 no Modo 3,
com as imagens atualizadas. O avanço da checklist permanece liberado,
sem o aviso de testes.

Tecnologias configuradas:

- React;
- TypeScript;
- Vite;
- SQLite com `@capacitor-community/sqlite` e `jeep-sqlite` no navegador;
- Android Studio e Android SDK;
- Capacitor 8 para empacotar a interface como aplicativo Android.

## Requisitos do ambiente

- Node.js 22 ou superior;
- npm;
- Git;
- Android Studio 2025.2.1 ou superior;
- Android SDK Platform 36 e Build-Tools 35.0.0 (solicitado pelo Gradle desta versão);
- JDK 21 para compilar o projeto Android.

## Instalar as dependências

No PowerShell:

```powershell
npm.cmd ci
```

No Prompt de Comando ou Git Bash, utilize `npm ci`. Esse comando instala as
versões registradas no `package-lock.json`.

## Executar no navegador

```powershell
npm.cmd run dev
```

Depois, acesse:

```text
http://localhost:5173
```

O Vite atualiza a página automaticamente durante o desenvolvimento.

## Dados locais e retomada

O aplicativo guarda, sem cadastro ou identificação do estudante, as preferências
de som, legendas e navegação e uma sessão em andamento para cada combinação de
montagem e modo. O passo, o grupo da preparação e as peças marcadas são salvos
quando mudam. Ao escolher novamente a mesma combinação, é possível continuar ou
começar de novo; a sessão anterior é marcada como descartada. Ao concluir, ela é
marcada como concluída. A prévia e a preparação também podem ser retomadas.

O banco SQLite possui três tabelas: `sessoes` (projeto, modo, passo, grupo e
situação), `pecas_marcadas` (unidades associadas a uma sessão) e
`configuracoes` (preferências do dispositivo). As gravações da checklist e a
troca de uma sessão descartada por outra são transacionais. O banco é local:
no Android fica nos dados do aplicativo; no navegador, o `jeep-sqlite` mantém
uma cópia no IndexedDB. Limpar os dados do aplicativo ou do navegador pode
apagá-lo. Não há sincronização entre aparelhos nem perfis de estudantes.

O arquivo `public/assets/sql-wasm.wasm` acompanha a versão de `sql.js` usada
pelo `jeep-sqlite`; ao atualizar essa dependência, atualize também esse arquivo
a partir de `node_modules/sql.js/dist/sql-wasm.wasm`.

## Verificações

Executar os testes automatizados:

```powershell
npm.cmd run test
```

Validar os tipos:

```powershell
npm.cmd run typecheck
```

Verificar o domínio isoladamente, sem os tipos de React e do navegador:

```powershell
npm.cmd run typecheck:domain
```

Verificar as decisões do fluxo sem depender de React ou do navegador:

```powershell
npm.cmd run typecheck:application
```

Gerar a versão de produção:

```powershell
npm.cmd run build
```

O resultado é criado em `dist/`, que não é enviado ao Git.

## Gerar e testar o APK Android

O aplicativo se chama **Montagem Guiada** e usa o identificador
`br.com.hivisson.montagemguiada`. O conteúdo de `dist/` é empacotado no APK;
não é necessário manter o servidor Vite ligado para executá-lo.

Configure o SDK e o JDK no terminal. Neste computador, os caminhos são:

```powershell
$env:ANDROID_HOME = 'D:\Android\Sdk'
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21'
```

Essas definições valem apenas para o terminal atual. Em outro computador,
ajuste os caminhos para as instalações locais. No Android Studio, selecione
também o JDK 21 em **Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JDK**.

Para gerar um APK de depuração no Windows:

```powershell
npm.cmd run android:apk
```

Esse comando compila a interface, sincroniza os arquivos com o Android e
executa o Gradle. A primeira compilação baixa as dependências Android e pode
demorar. O arquivo resultante fica em:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

As cópias anteriores identificadas para transferência ficam em
`apks/montagem-guiada-1.apk`, `apks/montagem-guiada-2.apk` e
`apks/montagem-guiada-3.apk`. Elas preservam os respectivos momentos de teste;
para obter o código atual, gere novamente `app-debug.apk` pelo comando acima.
São arquivos locais ignorados pelo Git,
fora da saída do Gradle para não serem apagados na próxima compilação.
Os números diferenciam apenas os arquivos; no tablet, o nome continua
**Montagem Guiada**, com a versão atualizada instalada sobre a anterior.

O APK de depuração serve para testes; a publicação exige uma compilação
de distribuição assinada com uma chave própria.

Para abrir o projeto no Android Studio:

```powershell
npm.cmd run android:sync
npm.cmd run android:open
```

Conecte um tablet com depuração USB habilitada e autorize o computador na
tela do dispositivo, ou inicie um emulador pelo Device Manager. Em seguida,
selecione o dispositivo no Android Studio e clique em **Run**. Também é possível usar:

```powershell
npm.cmd run android:run
```

Neste computador, o tablet virtual `AMA_Tablet_API_36` (Android 16) já está
configurado no Device Manager. Seus dados ficam em `D:\Android\avd`, fora do
repositório. Inicie-o pelo botão **▶** antes de executar o aplicativo.

É necessário um dispositivo ou emulador para executar o aplicativo, mas não
para gerar o APK. A configuração Android usa API mínima 24 (Android 7).
A compatibilidade visual e de interação deve ser validada nos tablets da instituição.
O projeto solicita orientação horizontal e utiliza tela inteira, ocultando as
barras do Android. Um gesto a partir da borda permite exibi-las temporariamente;
recortes da tela continuam sendo respeitados. Em tablets com versões recentes do Android, o sistema pode permitir
outras orientações; esse comportamento também precisa ser testado no dispositivo.

Após alterar o código React, execute novamente `android:sync` antes de usar
**Run** no Android Studio. Os comandos `android:apk` e `android:run` já fazem isso.
Em Linux/macOS, depois de sincronizar, compile com `cd android` e `./gradlew assembleDebug`.

## Fluxo disponível

- tela inicial sem autenticação;
- seleção do ano escolar;
- seleção da montagem;
- três modos de orientação, do maior para o menor suporte;
- quantidade de passos de montagem calculada e exibida em cada botão de modo;
- apresentação prévia do modelo;
- separação gradual de peças com confirmação por unidade nos Modos 1 e 2 do Disco de Newton;
- passo a passo visual com peças necessárias;
- navegação entre etapas;
- acompanhamento por miniaturas numeradas e reforço visual ou sonoro;
- tela de conclusão.

## Transição entre passos (em validação)

No guia, o conteúdo anterior esmaece por 280 ms e o novo aparece por 360 ms,
mantendo a troca em 640 ms, sem pausa adicional para a estrela. Quando há
conclusão, a estrela e o som começam durante a saída do passo atual. A estrela
é removida assim que o próximo passo começa a entrar, sem aparecer sobre ele. Não há
deslizamento do texto ou desfoque adicional. O cabeçalho e os
controles de som/legendas ficam parados. Durante a transição, as setas, miniaturas
e a checklist não recebem novos comandos; toques repetidos não acumulam avanços.
Voltar, saltar passos, avançar a prévia ou pular grupos sem conclusão não mostra
a estrela e mantém a troca de 640 ms. Sair do guia, reiniciar ou escolher outro
modo/projeto cancela as trocas e os reforços pendentes.

Etapas exclusivamente de conferência ou observação são identificadas por
`isCheck` e avançam sem estrela nem som de passagem, mantendo o esmaecimento
de 640 ms. Encaixes e preparação de conjuntos preservam o reforço, inclusive
quando não pedem peças novas. Nos modos agrupados, a etapa só é uma conferência
quando todas as ações de origem também são conferências; um encaixe junto com
sua conferência mantém o reforço. A conclusão do projeto conserva seu aviso e som.

Ao concluir um grupo do checklist, a mesma transição breve confirma a conclusão e
avança automaticamente para o próximo grupo. A conclusão do último grupo abre o
aviso de início e, em seguida, o primeiro passo da montagem. Voltar a um grupo
já completo preserva as marcações
sem provocar outro avanço automático. A estrela não reserva
espaço no cabeçalho nem reduz a área das imagens; seu efeito acompanha os 280 ms
da saída, sem prolongar a navegação. O som mantém as duas
notas ascendentes, com entrada/saída suaves, duração de 420 ms e ajuste moderado
de volume. O controle de som continua permitindo silenciá-lo; não altera o volume
do dispositivo. Os reforços não são disparados ao pular um grupo incompleto nem
ao voltar. A tela final mantém o fluxo de conclusão existente.

Com movimento reduzido nas preferências do sistema, a troca é imediata, sem
espera pela estrela nem sobreposição sobre o novo passo. O retorno sonoro é
preservado quando habilitado. O tempo da transição fica em
`src/presentation/stepTransition.ts`; o hook conecta os temporizadores à interface
sem modificar as regras de sequência, progresso ou confirmação de peças.

## Navegação por botões ou gestos (em validação)

O botão de engrenagem no canto superior direito reúne os controles de gestos,
legendas e som. As opções começam recolhidas e deslizam à esquerda da
engrenagem, na mesma faixa do cabeçalho, sem deslocar a montagem ou o título.
Os quatro botões mantêm áreas de toque de pelo menos 48 × 48 pixels e
cabem no espaço reservado aos controles. Tocar novamente, tocar fora, sair
com o foco do teclado ou pressionar Escape recolhe a faixa. Escape devolve o
foco à engrenagem. Abrir e fechar não altera as preferências; as opções
recolhidas ficam fora da navegação por toque, teclado e leitor de tela.
`GuideSettings` concentra essa apresentação e reutiliza as ações existentes.

O controle com o símbolo de uma mão, dentro das configurações, ativa ou desativa
os gestos. O padrão continua sendo navegação por botões; o ícone fica amarelo
quando os gestos estão ativos. A escolha fica salva no dispositivo.
Com gestos ativados, deslize com um dedo na área central: para a esquerda avança;
para a direita volta.

Ao ativar o controle, uma dica compacta demonstra o deslize por 2,4 s, sem som,
avanço automático ou bloqueio da tela. Ela desaparece no próximo toque/tecla ou
ao terminar a animação, e não se repete a cada passo. O `AA` controla sua legenda;
com movimento reduzido, a mão fica parada.

Nesse modo, as setas grandes dão lugar a pequenos triângulos laterais, sem o
círculo amarelo, mantendo áreas de toque de 48 × 48 pixels. No último passo,
o símbolo de avançar vira uma confirmação. Esses controles continuam disponíveis
como alternativa, inclusive com zoom ativo. Desativar os gestos restaura as setas
originais. O tamanho e o comportamento da barra de miniaturas não são alterados.

Gestos usam as mesmas decisões de avanço/retorno e a mesma transição de 640 ms,
sem alterar os passos dos modos, o som, a estrela ou as miniaturas. Não ultrapassam
o começo nem ignoram bloqueios de avanço. No último passo, deslizar para avançar
tem a mesma ação de concluir pela seta. O teclado continua disponível.

Um movimento precisa ter ao menos 64 pixels, ser predominantemente horizontal
e durar até 1,2 s. Toques, rolagem vertical e pinças não mudam o passo. Com zoom
ativo, arrastar continua movendo apenas a imagem. Na separação, as imagens e
os rótulos das peças permitem deslizar entre grupos. Um arraste ou uma pinça
não marca o checklist; um toque normal continua confirmando a peça. Botões,
links e as próprias caixas de seleção não iniciam swipes; a barra de miniaturas fica fora da área de gestos
e mantém sua rolagem. Trocar o modo de navegação, mudar de etapa ou sair do guia
cancela o reconhecimento pendente.

`src/presentation/stepSwipe.ts` reconhece o gesto sem depender de React;
`src/hooks/useStepSwipe.ts` conecta os ponteiros à navegação existente, sem
interferir na captura de ponteiros usada pelo zoom. Não há dependência adicional.
Esta interação precisa ser conferida no tablet.

## Acompanhamento por miniaturas (em validação)

Durante a montagem, uma faixa horizontal rolável acompanha a sequência.
Cada cartão mostra a imagem estática centralizada e ajustada à moldura, sem
deformação, com o número sobreposto sem caixinha ou fundo. O passo atual recebe
destaque amarelo e borda escura, com um contador compacto acima da faixa e uma
linha fina de progresso em dourado mais contrastante ao lado. Essa linha indica a posição atual,
não a confirmação de execução das etapas puladas. A seta decorativa foi removida;
a rolagem continua por gesto e os cartões permanecem clicáveis. As
miniaturas seguem a mesma contagem dos modos e incluem as duas viradas do Modo 1.
A prévia e a separação de peças não entram nessa numeração e mantêm suas próprias
indicações, sem a faixa de miniaturas.

A faixa mostra aproximadamente sete cartões por vez e permite rolar por todos
os passos. Os cinco primeiros ficam alinhados no início; a partir do sexto,
o atual fica centralizado ao avançar, voltar ou selecionar uma miniatura.
O espaço no fim da faixa permite centralizar também os últimos passos.
As imagens anteriores ao passo selecionado ficam um pouco mais escuras, sem
declarar que as etapas puladas foram realizadas. O destaque atual continua amarelo.
O retângulo atual recebe uma ampliação visual de 6%, usando a folga interna da
faixa sem mudar seu tamanho geral, a quantidade de cartões visíveis ou a navegação.

É possível tocar em uma miniatura para abrir diretamente aquele passo, sempre
com o mesmo esmaecimento. Isso não apaga as marcações da checklist, não concede
estrela/som de conclusão por etapas puladas e não conclui o projeto ao abrir a
última miniatura. A conclusão continua na seta do último passo. Durante a troca,
os botões de miniaturas ficam temporariamente bloqueados contra toques repetidos.
A rolagem por toque continua livre; ao focar a faixa, as setas do teclado
percorrem a faixa e os botões podem ser ativados por Enter ou Espaço.
O acompanhamento respeita a preferência de movimento reduzido do sistema.

O controle `AA` oculta o texto da legenda do contador, preservando os números,
o destaque do passo atual e as descrições acessíveis. As imagens são reutilizadas
do catálogo, sem criar cópias. As miniaturas dos giros permanecem estáticas;
a animação acontece somente na área principal dos modos 1 e 2. O Modo 3 mantém
as duas setas circulares, sem animação. `StepTimeline` organiza o acompanhamento e `StepThumbnail` cuida
da imagem estática, sem modificar as regras ou os dados da montagem.

## Tela inteira e ampliação (em validação)

O layout ocupa toda a área disponível, sem a moldura de proporção fixa. A faixa
continua mostrando aproximadamente sete miniaturas, com altura mais compacta
para liberar espaço à montagem. No Android, `SystemBars` do próprio Capacitor
oculta as barras; a atividade restaura o modo imersivo ao recuperar o foco,
permitindo acesso temporário às barras por gesto na borda. Não há nova dependência.

Na imagem principal, afaste dois dedos para ampliar (até 3×), aproxime-os para
reduzir e arraste a imagem ampliada com um dedo. O botão sobreposto `↺ 1×`
restaura o tamanho original. A ampliação fica limitada à montagem: as peças,
setas e miniaturas permanecem no lugar. Cada novo passo começa em 1×.
A prévia e as demonstrações de giro também permitem ampliação; a checklist
mantém seus próprios gestos de rolagem. Com foco na imagem, as teclas `+`, `-`
e `0` permitem ampliar, reduzir e restaurar. A alteração nativa exige gerar
e instalar novamente o APK (`npm.cmd run android:run`); o navegador não oculta
suas próprias barras automaticamente.

Ao abrir o primeiro passo de montagem de cada projeto/modo, uma dica mostra uma
mão abrindo polegar e indicador na diagonal, com setas nas duas direções e a legenda
`AFASTE DOIS DEDOS PARA AMPLIAR`. O desenho maior, o texto e o contorno escuro
reforçam o contraste, mantendo o aviso junto à borda inferior da imagem.
A faixa amarela e o desenho azul reforçam a visibilidade da animação sem
escurecer a página. Os toques, os gestos e a navegação continuam disponíveis.
Ela dura até 4,5 segundos e desaparece antes se a imagem for tocada ou o teclado
for usado para zoom. A demonstração repete o afastamento duas vezes, sem som,
exercício obrigatório ou ampliação automática.
O aviso não ocupa uma linha adicional nem impede navegar sem usar a pinça. Não aparece
na prévia ou checklist. No Modo 1 do Disco de Newton, reaparece nos passos
40, 42, 49 e 54 para lembrar a ampliação nos encaixes com mais detalhes.
Nos demais modos, permanece apenas no primeiro passo. O `AA` também oculta seu texto;
com movimento reduzido, o desenho permanece parado até a dica desaparecer.
`PinchGestureHint` concentra o aviso visual, sem alterar o controle do zoom.
Sua compreensão precisa ser validada com o público-alvo, sem presumir que o
mesmo desenho ou tempo será adequado para todas as crianças.

Ao tocar no botão de voltar aos modos durante um passo de montagem, aparece a
confirmação `SAIR DA MONTAGEM?`, com o passo atual ao fundo e os controles
bloqueados. O aviso informa que o progresso será guardado para continuar depois.
Abrir ou cancelar a confirmação mantém a montagem parada: somente o pop-up
anima sua entrada, sem executar a transição de saída e retorno do guia.
`CONTINUAR MONTAGEM`, em amarelo (primeira opção e foco inicial), ou Escape fecham o aviso
sem reiniciar o passo, o modo ou as marcações. `SAIR`, em vermelho suave, confirma a
saída; escolher um modo inicia uma nova atividade, como antes. Não há contagem
regressiva, confirmação por toque no fundo ou saída automática. Tab e Shift+Tab
permanecem nas duas ações. O texto essencial permanece mesmo com o AA desligado.
A prévia e a preparação mantêm o retorno direto aos modos. A regra fica em
`application/assemblyFlow.ts`, o hook coordena a navegação e `AssemblyExitScreen`
reutiliza a moldura e os estilos dos botões existentes.

## Montagens disponíveis

O catálogo filtra as montagens pelo ano escolhido. O Disco de Newton está
cadastrado para o 3º ano e mantém o identificador `color` das sessões salvas.

Para cadastrar outra montagem:

1. Gere as imagens WebP em `public/assets/montagens/<id>/`. Aponte as peças do
   kit para a biblioteca compartilhada em `public/assets/pecas/`.
2. Crie `src/data/montagens/<id>/index.ts` com um `export default` que satisfaça
   `MontagemDescritor`. Preencha o mesmo `id` da pasta, os anos (1 a 6), a prévia, as
   peças, os passos do Modo 1, os grupos dos modos 2 e 3 e as guias de imagem.
   Cada grupo referencia o `sourceFile` do último passo que cobre. Os grupos
   cobrem a sequência na ordem em que os passos foram cadastrados.
3. Acrescente o `id` à lista `idsPublicados` em `src/data/catalogo.ts`.

O catálogo deriva os passos de cada modo, os totais e a lista de cada ano.
O teste em `src/data/catalogo.test.ts` valida os arquivos e as referências dos
descritores publicados.

Os scripts de imagem usam Python com Pillow (`python -m pip install Pillow`)
e geram WebP com qualidade 85. Para IDs novos, o script de passos recebe PNGs
já enquadrados e mantém o nome de cada imagem em
`public/assets/montagens/<id>/passos-atualizados/`. O script de preparação
recebe PNGs organizados por categoria e mantém as subpastas em
`public/assets/pecas/`. Use nomes distintos quando as fotos forem diferentes
das que já existem na biblioteca.

### Disco de Newton

A escolha da montagem e dos modos reutiliza a imagem do último passo atualizado
do Modo 1, cadastrada como referência visual do projeto.

- Modo 1 — maior suporte: sequência segmentada com 55 etapas (53 imagens de montagem e 2 demonstrações animadas de virada);
- Modo 2 — suporte intermediário: sequência atualizada com 29 passos e checklist de preparação;
- Modo 3 — menor suporte: sequência atualizada e objetiva, com 16 passos;
- imagens de peças, tamanhos e encaixes correspondentes a cada etapa.

A prévia do modelo e a separação das peças não entram no total de passos de
montagem. Os totais dos botões e do progresso usam a mesma regra de contagem.
A sequência atualizada foi incorporada aos três modos. O Modo 1 oferece maior
segmentação; o Modo 2 agrupa ações com conferências pontuais; o Modo 3 reúne
blocos maiores para uma montagem mais objetiva.
Os totais dos botões e do progresso são recalculados a partir dos dados.

O Modo 2 mantém a prévia atualizada e a checklist dos quatro grupos antes dos
29 passos. Em `src/data/montagens/color/gruposModo2.ts`, cada conector azul/preto
e cada bucha cinza tem seu próprio encaixe; eixos vermelhos e vigas azuis são
divididos em pares. A preparação do eixo 4 com a engrenagem fica separada do
encaixe na estrutura. Há conferências pontuais dos braços, adaptador e montagem
final, sem pedir de novo peças já utilizadas. São as mesmas 31 peças do kit,
com no máximo duas unidades novas por passo. Os passos 10 e 20 mostram primeiro
a animação do giro e depois a imagem real do encaixe com as novas peças, sem
acrescentar etapas. O botão `↻` permite repetir. Prévia e checklist não
entram na numeração. Esta adaptação aguarda validação no tablet.

Os modos 2 e 3 compartilham `src/data/groupAssemblySteps.ts`, responsável por
somar as peças novas de trechos contínuos e reutilizar sua última imagem. Cada
modo apenas descreve seus agrupamentos, títulos e instruções, evitando cópias
da lógica e dos arquivos de imagem. O agrupamento também preserva a indicação
de giro e verifica se a sequência alcança o final da montagem. Somente o Modo 2
solicita os dados adicionais da animação; o Modo 3 continua estático. A definição
antiga do Modo 2 foi substituída, sem manter um segundo fluxo em paralelo.

O Modo 3 começa pela prévia atualizada e segue diretamente para 16 passos de
montagem, sem checklist. Em `src/data/montagens/color/gruposModo3.ts`, trechos contínuos
do catálogo atualizado são agrupados por ação: conectores repetidos, pares de buchas, eixos
vermelhos e vigas azuis. Cada grupo mostra a imagem final daquele trecho e soma
as peças usadas, preservando as 31 unidades do inventário sem solicitá-las de
novo nas conferências. As imagens individuais, tamanhos e guias são reutilizados,
sem criar cópias de arquivos ou alterar o Modo 1.

Os antigos passos 5, 7 e 13 do Modo 3 foram retirados. Os giros deixaram de ser
etapas separadas: suas setas aparecem nos encaixes seguintes (novos passos 5 e
11). O antigo passo 6 passou a ser o 5 após a renumeração. A preparação do eixo
com engrenagem foi incorporada ao encaixe seguinte (novo passo 6), mantendo as
peças e a instrução de preparar antes de encaixar. Unidade principal, adaptador
e motor mantêm seus próprios passos, seguidos pela conferência final. Prévia
não entra na contagem. A navegação, miniaturas, dica de pinça, legendas, zoom,
transições e reforços permanecem iguais. Essa adaptação aguarda validação no tablet.

O catálogo mantém as 53 imagens numeradas, sem inventar o número 14 ausente.
O Modo 1 utiliza a sequência completa de 55 passos de `src/data/montagens/color/passos.ts`,
sem agrupamentos: começa com a viga de 9 furos e preserva todas as conferências,
incluindo “CONFIRA OS TRÊS CONECTORES” no passo 7 (`7.png`). Prévia e checklist
são mantidos antes dos passos numerados. O Modo 1 não utiliza a sequência reduzida
dos outros modos. Os modos 2 e 3 mantêm seus próprios agrupamentos.
Os auxiliares `20-1`, `32-1`, `45_1` e `48_1` permanecem
após seus arquivos principais. As imagens extras com `x` são desconsideradas.

Nos modos 1 e 2, `OrientationDemo` demonstra o giro automaticamente após as
duas vistas carregarem, com a duração original de 5,2 segundos e botão `↻` para
repetir. As legendas ficam paradas e seguem o controle `AA`. No Modo 1, as
viradas continuam separadas nos passos 18 e 39, mantendo a vista final ao terminar.
No Modo 2, o giro termina mostrando o encaixe daquele mesmo passo, sem esconder
permanentemente as peças novas ou espelhar a imagem real do resultado.

No Modo 3, permanecem apenas as setas estáticas nos encaixes dos passos 5 e 11,
sem animação ou botão de repetir. A apresentação é escolhida por modo, sem
alterar as contagens de 55, 29 e 16 passos. Com movimento reduzido no sistema,
o Modo 1 mostra as vistas paradas lado a lado e o Modo 2 apresenta diretamente
o resultado do encaixe, sem exigir assistir ao giro.

A etapa que veio de `19.mp4` utiliza imagens nítidas para representar a mudança
com o eixo para cima. O segundo giro representa o outro lado do conjunto a
partir de `37.png`, sem antecipar os eixos vermelhos. `TurnArrows` compartilha
o desenho das setas usadas nas miniaturas e no Modo 3. Não há vídeo, modelo
3D, cópia adicional de imagem ou dependência de internet nesses passos.
Os desenhos preparados estão em `public/assets/montagens/color/passos-atualizados/`.
Os quadros de peças e a numeração antiga embutidos nos originais são retirados
das cópias para não aparecerem novamente na área de encaixe. O fundo externo
fica transparente, preservando o branco interno das vigas e as indicações de
encaixe. A numeração dos furos é uma camada separada do desenho.
As peças solicitadas em cada etapa reutilizam o catálogo individual da checklist;
as conferências não solicitam novamente peças já separadas.

Para preparar novamente os arquivos no Windows, sem modificar os originais:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/import-assembly-step-images.ps1 -MontagemId color -SourceDirectory 'C:\Users\heber\Documents\IFAL\TCC\PASSO A PASSO\PASSOS ATUALIZADO'
```

Durante a montagem, a área de trabalho é dividida em dois painéis: peças do
passo atual sobre cinza claro à esquerda (25% da largura), com espaçamentos
internos compactos, e encaixe esperado daquele passo sobre bege à direita (75%). As referências de
tamanho ficam abaixo das peças. Os títulos `PEÇAS` e `ENCAIXE` acompanham o
controle de legendas `AA`; as imagens mantêm suas proporções.
Quando há apenas uma unidade no passo, a peça fica centralizada no painel,
com nome e tamanho logo abaixo. Quando há unidades repetidas da mesma peça,
as imagens ficam uma abaixo da outra; passos com um único tipo repetido têm
o conjunto centralizado no painel cinza. A preparação inicial mantém sua
organização própria, sem alterar a proporção entre os painéis de peças e encaixe.
A imagem de encaixe também fica centralizada no próprio painel, preservando
as proporções e respeitando os limites da área disponível.
A prévia e a checklist permanecem sem essa divisão. Quando não há peças nem
referência de tamanho, o encaixe ocupa a largura inteira. Na orientação
vertical, os painéis ficam empilhados, com peças acima do encaixe.

Na preparação dos Modos 1 e 2, o inventário atual é apresentado em quatro grupos
por semelhança: vigas; eixos e engrenagens; conectores e buchas; componentes
principais. O grupo de vigas tem dois blocos: à esquerda, as quatro vigas brancas
empilhadas da menor para a maior (3, 3, 7 e 9 furos); à direita, as quatro vigas
azuis em L. As vigas brancas reutilizam as imagens originais, com alinhamento
quase horizontal, inclinação suave e numeração sobre os furos. Os demais grupos
mantêm sua organização por tipo. Cada unidade tem uma checkbox ao lado.
Todos os conjuntos mostram o nome da peça e, quando
necessário, a referência de tamanho: por exemplo, `9 FUROS` ou `TAMANHO 4`,
sem usar "unidades" para indicar comprimento. As vigas brancas possuem números
sobre cada furo e a bucha amarela é identificada como `BUCHA 1/2`.
O botão `AA`, ao lado do som, mostra ou oculta as legendas em todo o guia:
títulos da prévia e dos passos, nomes dos grupos, nomes das peças e medidas.
A mesma preferência é mantida ao navegar entre etapas e modos e ao reabrir o aplicativo,
sem apagar as confirmações; os números dos furos e as descrições de
acessibilidade permanecem. Os cartões não usam um fundo branco adicional.
Os textos visíveis da interface são apresentados em maiúsculas, preservando os
acentos e sem modificar os nomes dos arquivos ou os dados da montagem.

Os eixos pretos de tamanhos 4 e 8 aparecem como `EIXO CURTO` e `EIXO LONGO`,
reutilizando as imagens originais sem deformação. As réguas abaixo dos eixos
são numeradas de 1 a 4 e de 1 a 8 em unidades LEGO; não há número isolado ao
lado da peça para ser confundido com quantidade.
Na preparação, os eixos usam as medidas físicas informadas nos testes: 31 mm
para o eixo 4 e 63 mm para o eixo 8. O plugin Android local `PhysicalDisplay`
consulta a densidade física da tela; o serviço `physicalDisplay` calcula a
compensação usando a razão de pixels do WebView e a aplica somente aos eixos
em escala física. Isso corrige o tamanho reduzido causado pelas unidades CSS
sem alterar a escala do aplicativo inteiro ou identificar modelos de tablet
por valores fixos. No navegador ou sem o plugin, mantém-se a referência CSS.
A correspondência final deve ser conferida com a peça, pois depende da precisão
das métricas informadas pelo aparelho. Essa apresentação não tem botão de opção,
valores em centímetros nem aviso técnico na tela. A pinça fica desativada nos
eixos para preservar a escala; as outras peças da preparação permitem ampliar
e restaurar com `1×`.
Nos passos de montagem, a visualização dos eixos continua proporcional à área
disponível, sem aplicar a escala física. Aparece somente o eixo solicitado,
com borda, fundo, indicador e régua abaixo.
O outro tamanho não é exibido como referência, para evitar confusão sobre
quais peças precisam ser pegas.
Na checklist, os dois compartilham um cartão com fundo transparente, como os
demais blocos, e mantêm confirmações individuais. `AA` oculta os nomes; os números de
tamanho fazem parte da marcação visual e permanecem, assim como os números
dos furos das vigas. As quantidades e as sequências de montagem são preservadas.

O botão `PASSO A PASSO` aparece na prévia da montagem pronta (sem o indicador
`PRÉ-PASSO`) e em todos os grupos, permitindo pular a preparação,
independentemente das marcações. Ele abre diretamente o primeiro passo da
montagem do modo selecionado, sem apresentar o aviso de início. O atalho
preserva o checklist ao retornar e não concede reforços por grupos pulados.

O aviso `VAMOS MONTAR!` marca a mudança de atividade em uma moldura central sobre
o primeiro passo, já visível ao fundo. Os controles e os gestos desse fundo ficam
bloqueados enquanto a moldura está aberta. O aviso contém uma ilustração simples
de encaixe e o botão `COMEÇAR`. O primeiro passo fica liberado após
quatro segundos, ou assim que o estudante toca no botão. No fluxo normal, o
aviso aparece uma vez por execução, inclusive nos modos sem checklist, e não ocupa espaço nos
passos nem altera sua contagem. Voltar ou navegar por miniaturas não o repete;
reiniciar ou selecionar um modo inicia uma nova execução. O temporizador é
cancelado ao sair da tela, e botão e prazo compartilham uma única continuação.

Os avisos `VAMOS MONTAR!`, `SAIR DA MONTAGEM?` e de retomada escurecem toda a
página ao fundo, com opacidade de 65%. A dica de pinça e as transições entre
passos não aplicam esse escurecimento.

Ao confirmar a última unidade do grupo, aparece a estrela de reforço positivo,
com som conforme a preferência selecionada, e a transição abre automaticamente
o próximo grupo ou, no último grupo, o aviso de início da montagem.
O aviso possui volume reforçado e
entrada/saída suaves; o botão de som continua permitindo silenciá-lo. Isso não
modifica o volume do dispositivo. Para facilitar os testes de interface, o avanço
está temporariamente liberado mesmo sem confirmar todas as peças, sem aviso
adicional na interface. Pular um grupo não dispara a estrela nem o marca como
concluído. A exigência pode ser restaurada definindo
`REQUIRE_PREPARATION_CONFIRMATION = true` em `src/config/preparation.ts`.
Voltar preserva as marcações. Ao iniciar uma nova sessão a checklist começa
vazia; ao retomar uma sessão em andamento, suas marcações são restauradas.

As fotos individuais estão em `public/assets/pecas/`,
organizadas por tipo. São cópias transparentes de 640 × 640 pixels, com proporção
preservada e sem as margens vazias dos originais. Para atualizar essas cópias no
Windows, execute:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/import-preparation-images.ps1 -MontagemId color -SourceDirectory 'D:\IMAGENS'
```

A liberação de execução acima vale apenas para esse processo, sem alterar a
política permanente do Windows. Os arquivos originais não são modificados.
Os números dos arquivos indicam tamanho, não quantidade: as quantidades são
definidas separadamente em `src/data/montagens/color/pecas.ts`. Todos os tipos da
checklist possuem imagem individual, incluindo o eixo preto de tamanho 4.
Para importar apenas uma imagem cadastrada, acrescente `-FileName 'EIXO 4X.png'`
ao comando acima. As legendas dos passos ficam sobre o fundo da tela, sem faixa branca.

A seleção por ano/turma permanece para os testes na instituição; a troca por
categorias (RF12) está temporariamente adiada.

## Estrutura principal

```text
index.html              Entrada utilizada pelo Vite
capacitor.config.json   Nome, identificador e saída web do aplicativo
android/                Projeto nativo Android e Gradle Wrapper
src/
  App.tsx               Estado e navegação do aplicativo
  main.tsx              Inicialização do React
  components/           Componentes reutilizáveis
  screens/              Telas do fluxo
  data/
    catalogo.ts         Montagens publicadas e filtro por ano
    montarSequencias.ts Prévia, preparação e passos de cada modo
    montagens/          Descritores de cada montagem
  config/               Configuração de execução, sem regras de negócio
  domain/               Modelos e regras independentes da interface
    models.ts           Projetos, modos, peças e etapas sem detalhes visuais
  application/
    assemblyFlow.ts     Decisões de avanço, retorno, conclusão e reinício
    sessionRepository.ts Contrato de persistência das sessões de montagem
  presentation/
    types.ts            Imagens, modelos de tela e propriedades de apresentação
  hooks/                Navegação, fluxo, teclado e feedback
  services/             Integrações substituíveis, como áudio
  styles.css            Entrada dos estilos, com ordem explícita de carregamento
  styles/
    base.css            Tema, estrutura global e foco
    selection.css       Início, anos, projetos e escolha de modo
    guide.css           Guia, peças, checklist e ampliação
    axle-comparison.css Comparativo proporcional dos eixos
    assembly.css        Imagens da montagem e demonstrações de giro
    navigation.css      Setas, miniaturas e confirmação do passo
    feedback.css        Conclusão, acessibilidade e animações compartilhadas
    responsive.css      Adaptação da tela e movimento reduzido
public/assets/          Imagens e ícones
  montagens/            Imagens WebP de cada montagem
  pecas/                Biblioteca de peças do kit em WebP
```

Os estilos permanecem na mesma ordem da versão anterior, preservando a cascata,
os tamanhos e os efeitos. `src/main.tsx` importa somente `styles.css`; os arquivos
da pasta `styles/` são reunidos pelo Vite, sem carregamento manual por tela.

As regras de checklist e progresso ficam separadas da interface. Imagens e
numeração compartilham `DiagramImage`; a preparação e os passos reutilizam o
mesmo catálogo de peças. Os giros usam um componente próprio, configurado pelos
dados de cada etapa. O áudio é acessado pela interface substituível `SoundPlayer`.
Essa separação mantém responsabilidades pequenas sem criar camadas adicionais
apenas para aplicar SOLID.

Na primeira etapa da melhoria de arquitetura, os tipos comuns foram separados
entre `domain/models.ts` e `presentation/types.ts`. A apresentação acrescenta
imagens, legendas e callbacks aos modelos de domínio; o domínio não importa
esses detalhes. O antigo `src/types.ts` foi substituído, sem manter cópias ou
um arquivo que reexporte indiscriminadamente todos os tipos.
`tsconfig.domain.json` permite verificar as regras isoladamente.

Na segunda etapa, `application/assemblyFlow.ts` concentra as decisões de avanço,
retorno e conclusão, além da atualização do passo e dos reforços positivos.
Essas funções recebem dados e devolvem decisões, sem importar React, telas,
catálogos ou serviços de áudio. O hook `useAssemblyFlow` conecta essas decisões
ao estado do React, à checklist, à navegação e ao som. A confirmação de um grupo
continua sendo responsabilidade das regras de preparação; navegar não confirma
peças nem dispara sua celebração.
`tsconfig.application.json` verifica essa independência de React e do navegador.
Os componentes e as telas permanecem nas pastas atuais.

O hook recebe as operações de sessão pelo contrato `SessionRepository`, definido
na camada de aplicação. O `App.tsx` fornece a implementação SQLite, que mantém
as consultas e gravações em `src/services/storage.ts`.

Na terceira etapa, a configuração `REQUIRE_PREPARATION_CONFIRMATION` foi movida
para `config/preparation.ts`. O hook `useAssemblyFlow` fornece o mesmo valor ao
fluxo e à checklist. As regras recebem a exigência de confirmação por parâmetro,
sem importar a configuração de execução. Os testes verificam os dois comportamentos
independentemente do valor escolhido para o aplicativo. O valor atual continua
`false`, preservando o avanço livre para testes. Não há configuração automática
por ambiente: para exigir a confirmação no APK, altere o valor para `true` e
gere novamente o aplicativo.

## Versionamento

- `main`: versão estável e demonstrável;
- `develop`: integração das etapas de desenvolvimento;
- `feature/*`: branches temporárias para cada etapa, criadas a partir de `develop`;
- `v1.0.0-prototipo`: marco original preservado.
- `v1.1.0`: base estável com painéis de peças/encaixe e a sequência atualizada do Modo 1.
- `estavel-2026-11-18`: versão estável atual, com os ajustes de preparação,
  escala física dos eixos, gestos e avisos de início/saída.

As alterações partem de `develop`, diretamente ou em uma branch `feature/*`.
Depois de validadas e integradas em `develop`, são promovidas para `main`.
As tags estáveis preservam os marcos anteriores sem serem movidas.

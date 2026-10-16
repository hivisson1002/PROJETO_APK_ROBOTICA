# Projeto APK Robótica

Aplicativo de apoio a estudantes com TEA e TDAH durante atividades de robótica educacional. A interface é projetada para tablets Android em orientação horizontal e apresenta montagens em etapas visuais.

## Estado atual

O protótipo utiliza React e TypeScript, com integração Android pelo Capacitor. A interface original permanece preservada pela tag `v1.0.0-prototipo`.

Versão estável de referência: **1.1.0**, identificada pela tag `v1.1.0`.
É a base validada para continuar o desenvolvimento e os testes na instituição,
não uma declaração de que todos os requisitos foram implementados. O Modo 1
do Disco de Newton possui 55 passos; os Modos 2 e 3 ainda usam as sequências
anteriores. O avanço da checklist permanece liberado, sem o aviso de testes.
As transições lentas e o desfoque experimental não fazem parte desta versão.

Tecnologias configuradas:

- React;
- TypeScript;
- Vite;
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
O projeto solicita orientação horizontal e reserva espaço para as barras do
sistema. Em tablets com versões recentes do Android, o sistema pode permitir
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
- barra de progresso e reforço visual ou sonoro;
- tela de conclusão.

## Montagens disponíveis

### Disco de Newton

- Modo 1: nova sequência com maior orientação e segmentação, com 55 etapas (53 imagens e 2 demonstrações de virada por imagens);
- Modo 2: orientação intermediária, com 15 passos atuais;
- Modo 3: menor orientação, com 13 passos atuais;
- imagens de peças, tamanhos e encaixes correspondentes a cada etapa.

A prévia do modelo e a separação das peças não entram no total de passos de
montagem. Os totais dos botões e do progresso usam a mesma regra de contagem.
A sequência atualizada foi incorporada primeiro ao Modo 1. Os Modos 2 e 3
mantêm temporariamente as sequências anteriores, até a validação do novo
conteúdo e sua adaptação para suporte intermediário e reduzido.
Os totais dos botões e do progresso são recalculados a partir dos dados.

As 53 imagens numeradas são usadas na ordem dos arquivos, sem inventar o número
14 ausente. Os auxiliares `20-1`, `32-1`, `45_1` e `48_1` entram logo após seus
respectivos arquivos principais. As imagens extras com `x` são desconsideradas.
A etapa originalmente fornecida como `19.mp4` usa duas imagens nítidas para
demonstrar a mudança de orientação. O conjunto gira 180° no plano da tela durante
aproximadamente três segundos, com espaço para não cortar as peças. Ao terminar
o giro, a imagem é ajustada para a vista final, que fica na posição correta.
As legendas permanecem paradas e não giram com o conjunto. A sequência aguarda
as duas imagens carregarem e inicia automaticamente, acontece uma vez e mantém a vista
final, sem avançar sozinha. O botão `↻` repete a demonstração. Ao sair da etapa,
a animação é desmontada; ao retornar, começa novamente. O controle `AA` também
oculta suas legendas. Não há vídeo nem dependência de internet nessa etapa.
Com a preferência de movimento reduzido do sistema, as duas vistas aparecem
estáticas lado a lado. É um giro ilustrativo das imagens, não a reconstrução das
faces de um modelo 3D. A vista final deriva do passo 20 sem a engrenagem e a seta de encaixe,
que pertencem à etapa seguinte. O arquivo original de vídeo não é modificado.
Entre os antigos passos 38 e 39 do aplicativo foi inserido um giro horizontal
ilustrativo (novo passo 39), antes de encaixar os primeiros eixos vermelhos
(agora passo 40). Reutiliza a imagem do arquivo `37.png`, sem novas peças:
a rotação horizontal espelha a vista, sem reconstruir as faces do modelo 3D.
Não cria uma imagem duplicada nem modifica os arquivos originais. As legendas
dessa virada são próprias, sem indicar que o eixo deve apontar para baixo.
Os desenhos preparados estão em `public/assets/montagens/o-que-e-cor/passos-atualizados/`.
Os quadros de peças e a numeração antiga embutidos nos originais são retirados
das cópias para não aparecerem novamente na área de encaixe. O fundo externo
fica transparente, preservando o branco interno das vigas e as indicações de
encaixe. A numeração dos furos é uma camada separada do desenho.
As peças solicitadas em cada etapa reutilizam o catálogo individual da checklist;
as conferências não solicitam novamente peças já separadas.

Para preparar novamente os arquivos no Windows, sem modificar os originais:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/import-assembly-step-images.ps1 -SourceDirectory 'C:\Users\heber\Documents\IFAL\TCC\PASSO A PASSO\PASSOS ATUALIZADO'
```

Durante a montagem, a área de trabalho é dividida em dois painéis: peças do
passo atual sobre cinza claro à esquerda (25% da largura), com espaçamentos
internos compactos, e encaixe esperado daquele passo sobre bege à direita (75%). As referências de
tamanho ficam abaixo das peças. Os títulos `PEÇAS` e `ENCAIXE` acompanham o
controle de legendas `AA`; as imagens mantêm suas proporções.
Quando há apenas uma unidade no passo, a peça fica centralizada no painel,
com nome e tamanho logo abaixo. Passos com mais peças mantêm a organização atual.
A imagem de encaixe também fica centralizada no próprio painel, preservando
as proporções e respeitando os limites da área disponível.
A prévia e a checklist permanecem sem essa divisão. Quando não há peças nem
referência de tamanho, o encaixe ocupa a largura inteira. Na orientação
vertical, os painéis ficam empilhados, com peças acima do encaixe.

Na preparação dos Modos 1 e 2, o inventário atual é apresentado em quatro grupos
por semelhança: vigas; eixos e engrenagens; conectores e buchas; componentes
principais. As unidades de cada tipo permanecem lado a lado e cada imagem tem
uma checkbox ao lado. Todos os conjuntos mostram o nome da peça e, quando
necessário, a referência de tamanho: por exemplo, `9 FUROS` ou `TAMANHO 4`,
sem usar "unidades" para indicar comprimento. As vigas brancas possuem números
sobre cada furo e a bucha amarela é identificada como `BUCHA 1/2`.
O botão `AA`, ao lado do som, mostra ou oculta as legendas em todo o guia:
títulos da prévia e dos passos, nomes dos grupos, nomes das peças e medidas.
A mesma preferência é mantida ao navegar entre etapas e modos durante a sessão,
sem apagar as confirmações; os números dos furos e as descrições de
acessibilidade permanecem. Os cartões não usam um fundo branco adicional.
Os textos visíveis da interface são apresentados em maiúsculas, preservando os
acentos e sem modificar os nomes dos arquivos ou os dados da montagem.
Ao confirmar a última unidade do grupo, aparece a estrela de reforço positivo,
com som conforme a preferência selecionada. O aviso possui volume reforçado e
entrada/saída suaves; o botão de som continua permitindo silenciá-lo. Isso não
modifica o volume do dispositivo. Para facilitar os testes de interface, o avanço
está temporariamente liberado mesmo sem confirmar todas as peças, sem aviso
adicional na interface. Pular um grupo não dispara a estrela nem o marca como
concluído. A exigência pode ser restaurada definindo
`REQUIRE_PREPARATION_CONFIRMATION = true` em `src/config/preparation.ts`.
Voltar preserva as marcações; escolher
outro projeto/modo ou reiniciar a montagem limpa a checklist. O estado é mantido
somente durante a sessão, sem persistência após fechar o aplicativo.

As fotos individuais estão em `public/assets/montagens/o-que-e-cor/pecas/`,
organizadas por tipo. São cópias transparentes de 640 × 640 pixels, com proporção
preservada e sem as margens vazias dos originais. Para atualizar essas cópias no
Windows, execute:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/import-preparation-images.ps1 -SourceDirectory 'D:\IMAGENS'
```

A liberação de execução acima vale apenas para esse processo, sem alterar a
política permanente do Windows. Os arquivos originais não são modificados.
Os números dos arquivos indicam tamanho, não quantidade: as quantidades são
definidas separadamente em `src/data/preparationParts.ts`. Todos os tipos da
checklist possuem imagem individual, incluindo o eixo preto de tamanho 4.
Para importar apenas uma imagem cadastrada, acrescente `-FileName 'EIXO 4X.png'`
ao comando acima. As legendas dos passos ficam sobre o fundo da tela, sem faixa branca.

A seleção por ano/turma permanece para os testes na instituição; a troca por
categorias (RF12) está temporariamente adiada.

### Escavadeira

Fluxo demonstrativo utilizado para validar a interface. As imagens e instruções definitivas ainda dependem de validação pedagógica.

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
  data/                 Projetos e sequências de montagem por modo
  config/               Configuração de execução, sem regras de negócio
  domain/               Modelos e regras independentes da interface
    models.ts           Projetos, modos, peças e etapas sem detalhes visuais
  application/
    assemblyFlow.ts     Decisões de avanço, retorno, conclusão e reinício
  presentation/
    types.ts            Imagens, modelos de tela e propriedades de apresentação
  hooks/                Navegação, fluxo, teclado e feedback
  services/             Integrações substituíveis, como áudio
  styles.css            Aparência e adaptação para tablets
public/assets/          Imagens e ícones
```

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

As alterações são validadas na branch de funcionalidade antes de serem integradas em `develop` e `main`.

# Projeto APK Robótica

Aplicativo de apoio a estudantes com TEA e TDAH durante atividades de robótica educacional. A interface é projetada para tablets Android em orientação horizontal e apresenta montagens em etapas visuais.

## Estado atual

O protótipo utiliza React e TypeScript, com integração Android pelo Capacitor. A interface original permanece preservada pela tag `v1.0.0-prototipo`.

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

- Modo 1: maior orientação e segmentação, com 17 passos atuais;
- Modo 2: orientação intermediária, com 15 passos atuais;
- Modo 3: menor orientação, com 13 passos atuais;
- imagens de peças, tamanhos e encaixes correspondentes a cada etapa.

A prévia do modelo e a separação das peças não entram no total de passos de
montagem. Os totais dos botões e do progresso usam a mesma regra de contagem.
A nova sequência de aproximadamente 53 passos será incorporada posteriormente;
os números exibidos serão recalculados a partir do conteúdo inserido.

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
modifica o volume do dispositivo. As setas percorrem os grupos, liberando o avanço quando
as unidades do grupo estão confirmadas. Voltar preserva as marcações; escolher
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
  domain/               Definições dos modos e regras de contagem e progresso
  hooks/                Navegação, fluxo, teclado e feedback
  services/             Integrações substituíveis, como áudio
  types.ts              Tipos do domínio
  styles.css            Aparência e adaptação para tablets
public/assets/          Imagens e ícones
```

## Versionamento

- `main`: versão estável e demonstrável;
- `develop`: integração das etapas de desenvolvimento;
- `feature/*`: branches temporárias para cada etapa, criadas a partir de `develop`;
- `v1.0.0-prototipo`: marco original preservado.

As alterações são validadas na branch de funcionalidade antes de serem integradas em `develop` e `main`.

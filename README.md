# Montagem Guiada

Aplicativo de robótica educacional para estudantes com TEA e TDAH. Projetado para tablets Android em orientação horizontal, apresenta as montagens com imagens, instruções e reforço visual e sonoro.

## O que testar

Selecione **3º ano → Disco de Newton**. A montagem tem três níveis de suporte. O Modo 1 divide a montagem em 55 passos, o Modo 2 agrupa ações em 29 passos e o Modo 3 usa 16 passos. Os modos 1 e 2 incluem uma etapa de separação de peças antes da montagem.

Use os botões ou os gestos para navegar. A engrenagem do guia reúne as preferências de navegação, som e legendas.

## Executar no navegador

Use Node.js 22.12+, 24 ou 26+. Na raiz do repositório, instale as dependências e inicie o servidor.

```sh
npm ci
npm run dev
```

Abra [localhost:5173](http://localhost:5173). No PowerShell, use `npm.cmd` no lugar de `npm` caso a execução de scripts esteja bloqueada.

## Executar no Android

O aplicativo requer Android 7.0 ou superior. O APK de teste é gerado a partir do código no computador. Se você já recebeu o `app-debug.apk`, vá direto para a etapa 3.

### 1. Preparar o computador

- Instale Node.js 22.12+, 24 ou 26+, JDK 21 e Android Studio 2025.2.1 ou superior. Para baixar o código com `git clone`, instale também o Git.
- Abra **SDK Manager** no Android Studio. Em **SDK Platforms**, selecione **Android SDK Platform 36**. Em **SDK Tools**, marque **Show Package Details** e selecione **Android SDK Build-Tools 35.0.0** e **Android SDK Platform-Tools**. Clique em **Apply**, aceite as licenças e anote o caminho exibido em **Android SDK Location**. [Guia do SDK Manager](https://developer.android.com/studio/intro/update#sdk-manager)

### 2. Baixar o código e gerar o APK

No Windows, abra o PowerShell na pasta onde quer baixar o projeto.

```powershell
git clone --branch main https://github.com/hivisson1002/PROJETO_APK_ROBOTICA.git
Set-Location PROJETO_APK_ROBOTICA
```

Se preferir **Code → Download ZIP** no GitHub, extraia o ZIP e abra o PowerShell na pasta que contém `package.json`.

Execute os comandos abaixo no mesmo terminal. Ajuste `JAVA_HOME` para a pasta onde o JDK 21 foi instalado e `ANDROID_HOME` para o caminho mostrado no SDK Manager.

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21'
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
npm.cmd ci
npm.cmd run android:apk
```

A primeira compilação requer internet para baixar dependências. Quando aparecer **BUILD SUCCESSFUL**, procure o arquivo `android/app/build/outputs/apk/debug/app-debug.apk` dentro da pasta do projeto.

Em Linux ou macOS, após configurar o JDK e o SDK, execute `npm ci` e `npm run android:sync`. Depois, execute `./gradlew assembleDebug` na pasta `android/`.

### 3. Instalar e testar no celular ou tablet

1. Copie o `app-debug.apk` para a pasta **Downloads** do dispositivo. Se estiver usando um cabo USB, selecione **Transferência de arquivos** no Android.
2. No dispositivo, abra **Arquivos → Downloads**, toque em `app-debug.apk` e escolha **Instalar**. Se solicitado, autorize a instalação pelo gerenciador de arquivos. [Guia do Android](https://developer.android.com/distribute/marketing-tools/alternative-distribution#user-opt-in-for-installing-unknown-apps)
3. Abra **Montagem Guiada** e escolha **3º ano → Disco de Newton → Modo 1** para iniciar o teste.

Se a verificação de desenvolvedor bloquear a instalação pelo gerenciador de arquivos, use o ADB do **Platform-Tools**. Habilite a **Depuração USB** no dispositivo, conecte o cabo e autorize o computador. Com `ANDROID_HOME` configurado na etapa 2, confira se o aparelho aparece como `device` e execute o segundo comando. Se você recebeu o APK, use o caminho do arquivo salvo no computador. A instalação concluída exibe `Success`. [Guia de teste em dispositivo físico](https://developer.android.com/studio/run/device) · [Verificação de desenvolvedor e ADB](https://developer.android.com/developer-verification/guides/faq)

```powershell
& "$env:ANDROID_HOME\platform-tools\adb.exe" devices
& "$env:ANDROID_HOME\platform-tools\adb.exe" -d install -r ".\android\app\build\outputs\apk\debug\app-debug.apk"
```

### Alternativa pelo Android Studio

Após baixar o código e instalar as dependências, execute os comandos na raiz do projeto.

```sh
npm run android:sync
npm run android:open
```

Selecione **JDK 21** em **Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JDK**. Selecione um emulador ou um dispositivo com depuração USB e clique em **Run**. Execute `npm run android:sync` novamente após alterar a interface.

## Dados locais

O SQLite salva o progresso por montagem e modo, as peças marcadas e as preferências. Ao selecionar a mesma montagem e o mesmo modo, é possível retomar ou reiniciar. Após **50 minutos de inatividade**, os dados são limpos e as preferências voltam ao padrão. Se o app estiver fechado ou suspenso, a limpeza ocorre ao voltar.

O aplicativo funciona sem cadastro, arquivo `.env` ou backend. O APK roda offline.

## Verificações

```sh
npm test
npm run typecheck
npm run typecheck:domain
npm run typecheck:application
npm run build
```

## Estrutura principal

```text
index.html              Entrada do Vite
capacitor.config.json   Configuração do Capacitor
android/                Projeto nativo Android
src/
  App.tsx               Integração das telas e dos serviços
  application/          Fluxo de montagem e contrato SessionRepository
  components/           Componentes reutilizáveis
  config/               Configurações do app
  data/
    catalogo.ts         Catálogo e filtro por ano escolar
    montagens/          Descritores das montagens
  domain/               Modelos e regras de negócio
  hooks/                Navegação, retomada e interações
  presentation/         Modelos e lógica de apresentação
  screens/              Telas do aplicativo
  services/             SQLite, áudio e integrações com o dispositivo
  styles/               Estilos da interface
public/assets/
  montagens/            Imagens WebP das montagens
  pecas/                Biblioteca compartilhada de peças
scripts/                Tratamento das imagens
```

Para adicionar uma montagem, coloque as imagens WebP em `public/assets/montagens/<id>/`, crie o descritor `src/data/montagens/<id>/index.ts` e inclua o ID em `idsPublicados` no catálogo. Use o [Disco de Newton](src/data/montagens/color/index.ts) como referência e mantenha o ID após publicar, pois ele identifica as sessões salvas.

Ao atualizar o `jeep-sqlite`, mantenha `sql.js` e [`sql-wasm.wasm`](public/assets/sql-wasm.wasm) na versão compatível com o plugin. O `jeep-sqlite` 2.8.0 usa `sql.js` 1.11.0.

## Versionamento

- `main` — versão estável e demonstrável.
- `develop` — integração das etapas de desenvolvimento.
- `feature/*` — branches temporárias para cada etapa, criadas a partir de `develop`.

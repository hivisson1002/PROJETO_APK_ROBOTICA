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

O aplicativo requer Android 7.0 ou superior.

### Instalar o APK no celular ou tablet

1. Transfira o `app-debug.apk` gerado no computador para o dispositivo.
2. Abra o arquivo no gerenciador de arquivos e toque em **Instalar**. Se o Android solicitar, permita a instalação de apps dessa fonte. [Guia do Android](https://developer.android.com/distribute/marketing-tools/alternative-distribution#user-opt-in-for-installing-unknown-apps)
3. Abra o **Montagem Guiada** na lista de aplicativos.

Se a verificação de desenvolvedor bloquear o APK de teste, instale por USB pelo Android Studio conforme os passos abaixo. [Verificação para instalações no Android](https://developer.android.com/developer-verification/guides/faq)

### Compilar e executar pelo Android Studio

Use o Android Studio 2025.2.1 ou superior com o SDK Platform 36 e os Build-Tools 35.0.0. Selecione o **JDK 21** como Gradle JDK.

```sh
npm run android:sync
npm run android:open
```

Para testar por USB, conecte o celular ou tablet com depuração USB habilitada e autorize o computador no dispositivo. No Android Studio, selecione o dispositivo ou um emulador e clique em **Run**. Execute `npm run android:sync` novamente após alterar a interface.

No Windows, `npm run android:apk` gera o APK de teste em `android/app/build/outputs/apk/debug/app-debug.apk`. Para compilar pelo terminal, configure `JAVA_HOME` e `ANDROID_HOME` com os caminhos do JDK e do SDK. Em Linux ou macOS, use `./gradlew assembleDebug` na pasta `android/` após sincronizar.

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

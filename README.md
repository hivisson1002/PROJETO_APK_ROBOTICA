# Projeto APK Robótica

Aplicativo de apoio a estudantes com TEA e TDAH durante atividades de robótica educacional. A interface é projetada para tablets Android em orientação horizontal e apresenta montagens em etapas visuais.

## Estado atual

O protótipo está sendo migrado para React e TypeScript. A interface original permanece preservada pela tag `v1.0.0-prototipo`.

Tecnologias configuradas:

- React;
- TypeScript;
- Vite;
- Android Studio e Android SDK;
- Capacitor será integrado na próxima etapa da preparação Android.

## Requisitos do ambiente

- Node.js 22 ou superior;
- npm;
- Git;
- Android Studio e Android SDK para a futura geração do APK.

## Instalar as dependências

No PowerShell:

```powershell
npm.cmd install
```

No Prompt de Comando ou Git Bash, também é possível utilizar `npm install`.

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

## Fluxo disponível

- tela inicial sem autenticação;
- seleção do ano escolar;
- seleção da montagem;
- três níveis de detalhamento;
- apresentação prévia do modelo;
- passo a passo visual com peças necessárias;
- navegação entre etapas;
- barra de progresso e reforço visual ou sonoro;
- tela de conclusão.

## Montagens disponíveis

### Disco de Newton

- Nível 1: 13 passos objetivos;
- Nível 2: 15 passos guiados;
- Nível 3: 17 passos com microetapas;
- imagens de peças, tamanhos e encaixes correspondentes a cada etapa.

### Escavadeira

Fluxo demonstrativo utilizado para validar a interface. As imagens e instruções definitivas ainda dependem de validação pedagógica.

## Estrutura principal

```text
index.html              Entrada utilizada pelo Vite
src/
  App.tsx               Estado e navegação do aplicativo
  main.tsx              Inicialização do React
  components/           Componentes reutilizáveis
  screens/              Telas do fluxo
  data/                 Projetos, níveis e etapas
  domain/               Regras puras, como o cálculo de progresso
  hooks/                Navegação, fluxo, teclado e feedback
  services/             Integrações substituíveis, como áudio
  types.ts              Tipos do domínio
  styles.css            Aparência e adaptação para tablets
public/assets/          Imagens e ícones
```

## Versionamento

- `main`: versão estável e demonstrável;
- `develop`: integração das etapas de desenvolvimento;
- `feature/preparar-react-capacitor`: preparação React, TypeScript, Vite e Capacitor;
- `v1.0.0-prototipo`: marco original preservado.

As alterações são validadas na branch de funcionalidade antes de serem integradas em `develop` e `main`.

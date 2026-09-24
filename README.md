# Projeto APK Robótica

Protótipo navegável de um aplicativo de apoio a estudantes com TEA e TDAH durante atividades de robótica educacional. A interface foi projetada para tablets em orientação horizontal e apresenta montagens em etapas visuais.

## Estado atual

O repositório contém a versão web validada do protótipo. Ela não exige instalação de dependências nem conexão com a internet.

A versão original está preservada pela tag `v1.0.0-prototipo`. O desenvolvimento do aplicativo Android será iniciado posteriormente na branch `develop`, em etapas separadas.

## Executar no computador

Abra `index.html` em Chrome, Edge, Firefox ou Safari.

Para utilizar um servidor local, execute na pasta do projeto:

```powershell
py -m http.server 5500 --bind 0.0.0.0
```

Depois, acesse `http://localhost:5500`.

## Testar em um tablet

1. Conecte o computador e o tablet à mesma rede Wi-Fi.
2. Inicie o servidor local com o comando apresentado acima.
3. Execute `ipconfig` e identifique o endereço IPv4 do computador.
4. No tablet, abra `http://IP-DO-COMPUTADOR:5500`.
5. Se necessário, autorize o Python no Firewall do Windows.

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
index.html   Estrutura das telas
styles.css   Aparência e adaptação para tablets
app.js       Navegação, dados e interações
assets/      Imagens e ícones utilizados pelo protótipo
```

## Versionamento

- `main`: versão estável e demonstrável;
- `develop`: base para o desenvolvimento das próximas etapas;
- `v1.0.0-prototipo`: marco original preservado.

As próximas alterações funcionais devem ser desenvolvidas em branches próprias e integradas primeiro em `develop`.

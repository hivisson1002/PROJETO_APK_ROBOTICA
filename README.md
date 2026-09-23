# Protótipo Montagem Guiada

Protótipo navegável, criado para tablets em orientação horizontal, de um aplicativo de apoio a estudantes com TEA e TDAH durante aulas de robótica.

## Estado do repositório

- A versão atual do protótipo está preservada pela tag `v1.0.0-prototipo`.
- A branch `main` deve manter versões estáveis e demonstráveis.
- O desenvolvimento dos novos requisitos será feito de forma incremental, em branches próprias, sem alterar o marco original.
- A rastreabilidade dos 22 requisitos está em [`docs/REQUISITOS.md`](docs/REQUISITOS.md).
- A ordem proposta de implementação está em [`docs/PLANO-DESENVOLVIMENTO.md`](docs/PLANO-DESENVOLVIMENTO.md).

Nesta etapa o projeto continua sendo um protótipo web sem dependências e sem empacotamento Android. A criação do projeto mobile será realizada somente na primeira etapa de desenvolvimento aprovada.

## Como abrir

1. Abra o arquivo `index.html` em Chrome, Edge, Firefox ou Safari.
2. Use o tablet na orientação horizontal para ver o layout mais próximo das telas de referência.
3. Não é necessário instalar dependências nem estar conectado à internet.

## Testar no tablet pela rede local

1. Conecte o computador e o tablet na mesma rede Wi-Fi.
2. No VS Code, abra `index.html` e clique em `Go Live`.
3. No computador, execute `ipconfig` e localize o Endereço IPv4 do adaptador Wi-Fi.
4. No navegador do tablet, acesse `http://IP-DO-COMPUTADOR:5500`.
5. Mantenha o VS Code e o Live Server abertos durante o teste.

O projeto configura o Live Server para escutar em `0.0.0.0`, permitindo o acesso de outros dispositivos da rede. Se o tablet não conseguir abrir a página, permita o acesso do Live Server ou do VS Code no Firewall do Windows e verifique se a rede bloqueia a comunicação entre dispositivos.

## Editar no VS Code

1. Abra `prototipo-montagem-guiada.code-workspace` no VS Code.
2. Os arquivos principais são `index.html`, `styles.css` e `app.js`.
3. As telas originais estão em `assets/referencias` com nomes de `tela-01` até `tela-04`.
4. Para visualizar, pressione `Ctrl+Shift+P`, escolha `Tasks: Run Task` e execute `Abrir protótipo no navegador`.
5. Para incluir novas imagens, copie os arquivos para `assets/imagens` ou `assets/referencias` e use caminhos relativos, por exemplo: `assets/imagens/minha-imagem.png`.

## Qualidade visual

- As quatro telas iniciais foram reconstruídas com HTML e CSS; textos, botões, contornos e blocos decorativos permanecem nítidos ao ampliar.
- O logotipo e os modelos de robótica em alta resolução ficam em `assets/ilustracoes`.
- O fundo tratado da tela inicial possui 1673 × 940 px e está salvo como `assets/ilustracoes/fundo-inicial-hd.png`.
- O mesmo fundo tratado é utilizado nas telas de início, seleção de turma, seleção de montagem e seleção de nível para manter a consistência visual.
- A tela de passo a passo também utiliza o fundo padrão suavizado, preservando a identidade visual sem competir com as instruções e as peças da montagem.
- Na tela de passo a passo, um único cartão reúne o bloco visual das peças e uma ilustração central ampliada, preservada sem deformação.
- A interface visual simplificada oculta os nomes da montagem, do nível, das peças e as frases de instrução. A barra inferior informa o passo e recebe setas grandes; no cabeçalho, `NÍVEIS` é acompanhado pelo símbolo visual do nível selecionado.
- As setas de navegação ficam centralizadas verticalmente nas extremidades da tela, em botões circulares amarelos. Elas aparecem em preto no estado normal e em branco durante o toque.
- O primeiro passo de `Disco de Newton` utiliza a ilustração transparente fornecida separadamente, ampliada sem alterar sua proporção.
- Quando o recorte de peças já possui um retângulo próprio, o aplicativo remove molduras adicionais e utiliza o próprio recorte como bloco visual. A ilustração do passo permanece centralizada e limitada ao cartão principal.
- Os recortes otimizados ficam em `assets/montagens/o-que-e-cor/nivel-2/otimizadas`: as margens brancas das peças e as margens transparentes excessivas da primeira montagem foram removidas, preservando os arquivos originais.
- No pré-passo, a seta de etapa anterior fica oculta. No Passo 1 ela já aparece na extremidade esquerda e permite retornar à apresentação da montagem pronta.
- O cabeçalho usa colunas laterais simétricas para manter o nome da montagem geometricamente centralizado em uma cápsula amarela. As ilustrações recebem margem interna, proporção preservada e não utilizam ampliações por transformação.
- As ilustrações são apresentadas como imagens centrais com `object-fit: contain`, garantindo que o passo inteiro permaneça visível, sem recorte ou deformação.
- Antes do Passo 1, a montagem `Disco de Newton` apresenta o modelo final e, em seguida, um inventário transparente com todas as peças. Essas duas telas não entram na contagem nem geram recompensa ao avançar.
- Cada etapa apresenta seu nome em uma etiqueta central dentro do cartão principal. Os passos 2 a 15 utilizam cópias com fundo transparente armazenadas em `nivel-2/otimizadas`.
- Cada etapa também exibe seu número no canto superior esquerdo do cartão, logo abaixo do botão `NÍVEIS`; o pré-passo recebe uma identificação própria.
- Os passos 1, 2, 3, 5, 6 e 12 apresentam a referência visual de tamanho fornecida pelo PDF junto ao quadro das peças. Os quadros de peças dos passos 12 a 15 foram refeitos integralmente para eliminar cortes.
- As montagens dos passos 5 e 12 a 15 foram extraídas novamente das páginas originais: a engrenagem do Passo 5 permanece completa, e os elementos auxiliares do Passo 12 são apresentados sem fragmentos da página ou duplicação da régua.
- As imagens da montagem são renderizadas uma única vez por uma tag de imagem; o fundo duplicado foi removido. Todos os recortes recebem uma revisão no endereço para impedir que o navegador reutilize versões defeituosas armazenadas em cache.
- Os quadros do Passo 5, do Passo 11 e do Passo 14 foram recortados pelas bordas reais: a régua do Passo 5 não possui margem vazia, o número da página foi removido do Passo 11 e a marca incorreta foi retirada do Passo 14.
- Após a auditoria dos 15 quadros, a marca indevida `92x` e o fragmento excedente também foram removidos das peças necessárias do Passo 15.
- O quadro auxiliar retirado do Passo 5 foi preservado como `assets/montagens/o-que-e-cor/nivel-3/extra-eixo-engrenagem.png`, destinado a uma futura microetapa do Nível 3.
- Depois da tela inicial, o fundo recebe desfoque suave de 2px, redução de saturação e uma camada creme translúcida para diminuir distrações e preservar o foco no conteúdo.
- O botão `INICIAR` recebe um destaque animado leve e temporário; dispositivos configurados para reduzir movimento desativam automaticamente a animação.
- Os títulos e as opções das telas 2 a 4 usam uma fonte não condensada, facilitando a distinção entre letras; na tela de passo a passo, apenas o nome da montagem segue esse padrão.
- As imagens antigas de 468 × 263 px foram mantidas apenas em `assets/referencias` para comparação e não são mais usadas como fundo das telas.
- Os dois modelos do botão de voltar ficam preservados em `assets/icones`: `botao-voltar-classico.svg` é a versão ativa e `botao-voltar.svg` é a alternativa anterior.

## Fluxo disponível

- Tela inicial com acesso direto, sem autenticação.
- Seleção do ano escolar.
- Seleção da montagem (fluxo completo da Escavadeira; demais cartões sinalizados como conteúdo futuro).
- Seleção entre três níveis de apoio.
- Passo a passo visual com peças necessárias.
- Botões para avançar e retornar.
- Barra de progresso e reforço visual/sonoro.
- Tela de conclusão com opção de repetir ou escolher outra montagem.

## Teste da montagem “Disco de Newton”

- O nível 1 contém 13 passos objetivos. Ele não apresenta o inventário geral nem as microetapas; os passos originais 13, 14 e 15 são reunidos em uma única finalização.
- O nível 2 contém 15 passos adaptados do guia de montagem fornecido.
- O nível 3 contém 17 passos. As explicações auxiliares da engrenagem e dos quatro braços foram transformadas em microetapas próprias antes dos respectivos encaixes.
- Cada passo utiliza um recorte para as peças necessárias e outro para a montagem.
- As quantidades válidas são preservadas nos próprios quadros visuais, depois da remoção de números e fragmentos capturados indevidamente das páginas.
- O nível 3 divide as ações mais complexas em microetapas, mantendo uma ação principal por tela.
- No Passo 13 do Nível 1, a imagem apresenta a montagem final e um único quadro reúne a unidade, o módulo, o conector e o motor necessários para concluir.

## Diferença entre os níveis

- **Nível 1:** menos etapas e instruções mais resumidas.
- **Nível 2:** mais segmentação, setas e destaques visuais.
- **Nível 3:** microetapas e orientação mais detalhada.

As sequências da Escavadeira são demonstrativas para validação de interface. As imagens e instruções definitivas de cada kit devem ser cadastradas depois da validação pedagógica com professores e estudantes.

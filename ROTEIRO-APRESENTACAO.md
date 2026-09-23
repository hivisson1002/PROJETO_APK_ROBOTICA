# Roteiro para apresentação de acompanhamento

## Objetivo da demonstração

Apresentar um protótipo inicial para tablets que auxilia estudantes com TEA a acompanhar visualmente a montagem de robôs nas aulas de robótica.

## Preparação antes da apresentação

1. Usar o tablet ou o navegador em orientação horizontal e zoom de 100%.
2. Abrir `http://127.0.0.1:5500/index.html?rev=20260903-27`.
3. Confirmar que o som está ligado e que os botões de avançar e voltar funcionam.
4. Manter a pasta do projeto e o arquivo ZIP como cópia de segurança.

## Demonstração sugerida — 5 a 7 minutos

1. **Tela inicial:** explique a identidade visual inspirada em blocos e o acesso sem autenticação.
2. **Escolha da turma:** mostre os botões grandes, com cores diferentes e disposição adequada ao tablet.
3. **Escolha da montagem:** selecione `Disco de Newton`.
4. **Escolha do nível:** compare o Nível 1, com 13 passos objetivos; o Nível 2, com 15 passos guiados; e o Nível 3, com 17 passos e microetapas.
5. **Preparação:** mostre primeiro a montagem pronta e depois o inventário com todas as peças necessárias.
6. **Passo 1:** destaque as peças necessárias, a referência de tamanho, o número da etapa e o retorno ao pré-passo.
7. **Passos 5 e 12:** mostre as diferenças entre uma ação simples e uma etapa com apoio visual adicional.
8. **Passos 14 e 15:** mostre a finalização da montagem e avance até a tela de conclusão.
9. **Nível 3:** mostre o Passo 4, que prepara o eixo e a engrenagem, e o Passo 13, que prepara os quatro braços antes do encaixe.

## Diferenciais para explicar

- Predomínio de instruções visuais e redução de textos longos.
- Navegação previsível, com uma ação principal por vez.
- Peças necessárias apresentadas antes da ação de montagem.
- Referências de tamanho mantidas quando são importantes para evitar a escolha da peça errada.
- Barra de progresso, retorno à etapa anterior e reforço positivo ao avançar.
- Proposta de três níveis de detalhamento para adaptar o apoio às necessidades do estudante. O Nível 3 já demonstra a divisão de ações complexas em microetapas.

## Estado atual do protótipo

### Implementado

- Fluxo navegável da tela inicial até a conclusão.
- Sequência objetiva no Nível 1, com pré-passo e 13 etapas.
- Sequência real de `Disco de Newton` no Nível 2, com apresentação da montagem, inventário e 15 etapas.
- Sequência de apoio ampliado no Nível 3, com pré-passo e 17 etapas.
- Imagens transparentes, quadros de peças, referências de tamanho, som e progresso.
- Layout horizontal responsivo para tablets.

### Próximas etapas

- Validar pedagogicamente se o agrupamento final do Nível 1 está simples e objetivo o suficiente.
- Validar com a professora se outras ações também devem ser divididas em microetapas no Nível 3.
- Realizar testes de uso com professores e estudantes.
- Registrar tempo de conclusão, pedidos de ajuda, erros de escolha de peças e necessidade de retorno entre etapas.

## Perguntas para fazer à professora

1. A quantidade de informação visual por tela está adequada?
2. As peças e referências de tamanho estão suficientemente legíveis no tablet?
3. O pré-passo com a montagem completa ajuda a compreender o objetivo?
4. Quais passos devem ser divididos no Nível 3?
5. O som e o reforço visual devem iniciar ligados ou depender da preferência do estudante?
6. Quais critérios deverão ser observados em um teste com estudantes?

## Mensagem de encerramento

“Esta versão valida a navegação e a apresentação visual do passo a passo. O próximo ciclo será orientado pelo retorno pedagógico sobre quantidade de detalhes, tamanho das imagens e divisão das etapas nos três níveis.”

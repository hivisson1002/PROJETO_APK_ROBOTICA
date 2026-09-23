# Requisitos consolidados do aplicativo AMA

Este documento transforma o levantamento consolidado em uma referência rastreável para o desenvolvimento. O público-alvo permanece composto por crianças com Transtorno do Espectro Autista e Transtorno do Déficit de Atenção e Hiperatividade.

Os estados abaixo descrevem somente a versão preservada em `v1.0.0-prototipo`:

- **Atendido:** o comportamento principal já está demonstrável no protótipo.
- **Parcial:** existe uma base visual ou funcional, mas faltam critérios do requisito consolidado.
- **Planejado:** o comportamento ainda não foi implementado.

| ID | Requisito | Prioridade | Estado atual | Lacuna principal |
| --- | --- | --- | --- | --- |
| RF1 | Exibição do passo a passo | Alta | Atendido | Validar a continuidade pedagógica de todas as sequências definitivas. |
| RF2 | Modos de detalhamento | Alta | Parcial | Corrigir a semântica para que o Modo 1 ofereça mais apoio e o Modo 3 menos apoio. |
| RF3 | Acompanhamento do progresso | Alta | Parcial | Substituir a barra linear por cinco ou seis miniaturas numeradas, navegáveis e com estados por cor. |
| RF4 | Reforço visual positivo | Média | Parcial | Ajustar ritmo, esmaecimento do fundo e confirmação sonora configurável. |
| RF5 | Navegação entre etapas | Alta | Parcial | Incluir gesto horizontal de swipe e separar visualmente o retorno aos modos. |
| RF6 | Sistema de previsibilidade | Alta | Atendido | Manter a prévia do projeto em todos os novos conteúdos. |
| RF7 | Acesso simplificado | Média | Atendido | Preservar o acesso sem autenticação no aplicativo final. |
| RNF8 | Usabilidade | Alta | Parcial | Reduzir elementos simultâneos e distribuir as peças em subconjuntos legíveis. |
| RNF9 | Consistência visual | Alta | Parcial | Formalizar o padrão de ícones, cores, tipografia, maiúsculas e espaçamentos. |
| RNF10 | Compatibilidade | Alta | Planejado | Criar o projeto Android e validar toque, legibilidade e desempenho nos tablets da instituição. |
| RNF11 | Adequação da capa ao público-alvo | Alta | Parcial | Revisar título, imagens e linguagem com os critérios da avaliação mais recente. |
| RF12 | Organização dos projetos por categorias | Alta | Planejado | Substituir a seleção por turmas por categorias temáticas extensíveis. |
| RF13 | Atividade introdutória simplificada | Média | Planejado | Criar uma montagem inicial com menos peças e avaliar o uso do kit LEGO 9656. |
| RF14 | Quantidade de passos por modo | Alta | Planejado | Mostrar, antes do início, o total real de passos de cada modo. |
| RF15 | Checklist para separação das peças | Alta | Planejado | Permitir marcar individualmente as peças já localizadas. |
| RF16 | Representação visual das quantidades | Alta | Planejado | Repetir visualmente cada peça em vez de depender de rótulos como `3x`. |
| RNF17 | Tela de montagem em duas colunas | Alta | Parcial | Padronizar a coluna cinza de peças e a coluna bege de encaixe. |
| RNF18 | Correspondência com o material físico | Média | Parcial | Validar posição, ângulo e orientação de cada imagem com as peças reais. |
| RF19 | Identificação dos pontos de encaixe | Alta | Parcial | Aplicar numeração ou destaque consistente aos furos semelhantes. |
| RF20 | Destaque da peça do passo atual | Alta | Parcial | Demonstrar rotação, inversão, deslocamento e posição final de forma consistente. |
| RF21 | Aproximação por toque | Média | Planejado | Permitir ampliar e fechar imagens sem mudar de passo ou perder o estado. |
| RF22 | Controle de exibição das legendas | Média | Planejado | Adicionar um controle específico para mostrar ou ocultar legendas. |

## Regra de rastreabilidade

Cada alteração futura deve citar pelo menos um ID desta matriz no nome da issue, na branch ou na descrição do pull request. Um requisito só pode passar para **Atendido** depois de cumprir seus critérios de aceite e ser verificado no tablet Android de referência quando envolver interação, legibilidade ou desempenho.

# Como contribuir

## Branches

- `main`: versões estáveis e demonstráveis.
- `develop`: integração das etapas em desenvolvimento.
- `feat/rfNN-descricao`: implementação de requisito funcional.
- `feat/rnfNN-descricao`: implementação de requisito não funcional.
- `fix/descricao`: correção isolada.
- `docs/descricao`: documentação sem alteração funcional.

## Commits

Use mensagens curtas e objetivas, preferencialmente no padrão:

- `feat: implementa RF15 checklist de peças`
- `fix: preserva estado ao fechar ampliação`
- `docs: detalha critérios da etapa 2`
- `test: cobre janela de miniaturas do RF3`

## Pull requests

Cada pull request deve:

1. informar os IDs dos requisitos afetados;
2. descrever o comportamento anterior e o novo;
3. apresentar os testes executados;
4. incluir evidências visuais quando a interface mudar;
5. manter o escopo limitado a uma etapa ou conjunto coerente de requisitos.

Não altere nem mova a tag `v1.0.0-prototipo`.

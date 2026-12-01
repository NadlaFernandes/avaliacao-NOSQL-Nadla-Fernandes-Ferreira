# Evidências do estudante

Nome:
Turma:
Data:

## 1. API e CRUD
- POST:
- GET por ID:
- PATCH:
- DELETE:

## 2. Operadores
- Igualdade:
- Comparação/intervalo:
- Regex:
- Operadores lógicos:
- $exists:

## 3. Paginação e aggregation
- Parâmetros de paginação testados:
- Resultado do relatório por categoria:

## 4. Segurança e monitoramento
- Como as credenciais são protegidas: a URI local fica em `.env`, listado no `.gitignore`; `.env.example` não contém credenciais. Para Atlas, configure um usuário dedicado com acesso somente ao banco da avaliação.
- Validações/filtros permitidos: a API valida ObjectIds, campos de criação/atualização e parâmetros de filtro por lista permitida. Erros internos não retornam stack trace nem detalhes de conexão.
- Explain: executionTimeMillis: 1 ms (medição local com 12 documentos temporários; esse valor varia por ambiente).
- Explain: totalDocsExamined / totalKeysExamined: 12 / 0; plano `COLLSCAN`, com 2 documentos retornados. Os registros temporários foram removidos após a medição.
- Interpretação: o índice `{ categoriaId: 1, ativo: 1 }` não atende a consulta usada, que filtra `ativo` e intervalo de `preco` sem informar `categoriaId`. Se essa consulta for frequente em uma base maior, avalie um índice começando por `ativo` e incluindo `preco`, comparando o `explain` antes e depois.

## 5. Backup e restauração
- Comando de backup:
- Comando de restauração:
- Como confirmou a restauração:

# Evidências do estudante

- Nome: Nadla Fernandes Ferreira
- Turma: 3° semestre DSM
- Data: 30/11/2026

## 1. API e CRUD

- POST: HTTP 201; produto temporário criado com `_id` e timestamps.
- GET por ID: HTTP 200 para produto existente; HTTP 400 para ID malformado; HTTP 404 para ID válido sem documento correspondente.
- PATCH: HTTP 200 ao atualizar `preco` com `$set` e estoque com `$inc`; tentativa de estoque negativo foi recusada com HTTP 400.
- DELETE: HTTP 200 e produto desativado (`ativo=false`), preservando o documento.

## 2. Operadores

- Igualdade: `ativo=true`.
- Comparação/intervalo: `estoqueMax=2` e `precoMin=100&precoMax=200`.
- Regex: `termo=final`; o termo é escapado antes de montar a expressão regular.
- Operadores lógicos: `ativo=true&precoMin=100` com AND; `ativo=false&precoMin=100&modo=ou` com OR.
- `$exists`: `somenteComDescricao=true` e `somenteComDescricao=false`.
- Um parâmetro de operador arbitrário foi recusado com HTTP 400.

## 3. Paginação e aggregation

- Parâmetros de paginação testados: `page=1&limit=1`, limite acima de 50 limitado a 50, `page=0` recusado com HTTP 400. A resposta contém `items`, `page`, `limit`, `total` e `totalPages`.
- Resultado do relatório por categoria: em uma verificação com dados temporários, 1 produto ativo, 4 unidades em estoque e valor total de 480. Os dados temporários foram removidos do banco original.

## 4. Segurança e monitoramento

- Como as credenciais são protegidas: a URI local fica em `.env`, listado no `.gitignore`; `.env.example` não contém credenciais. A URI local de desenvolvimento não usa autenticação. Para Atlas, configure um usuário dedicado com acesso somente ao banco da avaliação.
- Validações/filtros permitidos: a API valida ObjectIds, campos de criação/atualização e parâmetros de filtro por lista permitida. Erros internos não retornam stack trace nem detalhes de conexão.
- Explain: `executionTimeMillis`: 1 ms em uma medição com 12 documentos temporários; o tempo varia conforme ambiente e dados.
- Explain: `totalDocsExamined` / `totalKeysExamined`: 12 / 0; plano `COLLSCAN`, com 2 documentos retornados. Os registros temporários foram removidos após a medição.
- Interpretação: o índice `{ categoriaId: 1, ativo: 1 }` não atende à consulta testada, que filtra `ativo` e intervalo de `preco` sem informar `categoriaId`. Para uma consulta frequente em uma base maior, avalie um índice começando por `ativo` e incluindo `preco`, comparando o explain antes e depois.

## 5. Backup e restauração

- Comando de backup: `mongodump --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm" --out="./backup"`.
- Comando de restauração: `mongorestore --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm_restore" ./backup/avaliacao_nosql_dsm`.
- Como confirmou a restauração: o banco `avaliacao_nosql_dsm_restore` contém as coleções `categories` (1 documento) e `products` (2 documentos). O backup local está em `template/backup`, ignorado pelo Git.
- O banco de origem estava vazio; usei documentos fictícios temporários para demonstrar o procedimento. Removi esses documentos da origem após a confirmação. A cópia restaurada e o backup local permanecem para demonstração.

## 6. Checklist final

- [x] Repositório individual criado e branches das etapas enviadas ao GitHub.
- [x] `.env` configurado localmente e ignorado pelo Git.
- [x] Dependências instaladas; API iniciada e health check confirmado.
- [x] Validações, índice, criação, consulta por ID, filtros, atualização e desativação implementados.
- [x] Paginação e relatório de aggregation implementados.
- [x] Segurança básica verificada e explain executado e interpretado.
- [x] Backup e restauração demonstrados em bancos locais de teste.
- [x] Evidências preenchidas.
- [ ] Confirmar o usuário de menor privilégio no banco fornecido pelo professor/Atlas; o MongoDB local usado nesta verificação não tem autenticação.
- [ ] Fazer a demonstração individual e entregar o link depois de mesclar a branch final na `main`.

## 7. Envio do repositório

- Repositório individual: https://github.com/NadlaFernandes/avaliacao-NOSQL-Nadla-Fernandes-Ferreira
- Branch com as etapas atuais: `etapa-9-e-10`. A branch ainda não foi mesclada na `main`; faça o merge final antes de entregar o link ao professor.

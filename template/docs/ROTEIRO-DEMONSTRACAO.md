# Roteiro para demonstração individual

## 1. Iniciar e verificar a API

No terminal, execute `npm run dev` e consulte `GET http://localhost:3000/api/health`. Mostre que a resposta indica `status: ok` e `database: true`.

## 2. Demonstrar o CRUD

Use um `categoriaId` existente no banco de teste e envie este corpo a `POST /api/products`:

```json
{
  "nome": "Monitor de demonstração",
  "descricao": "Monitor Full HD",
  "preco": 899.9,
  "estoque": 10,
  "ativo": true,
  "categoriaId": "ID_DE_CATEGORIA",
  "tags": ["monitor", "fullhd"]
}
```

Use o `_id` retornado em `GET /api/products/:id`. Para atualizar, envie a `PATCH /api/products/:id`:

```json
{ "preco": 950, "estoqueDelta": -2 }
```

Explique que `preco` é aplicado com `$set` e `estoqueDelta` com `$inc`. `DELETE /api/products/:id` define `ativo=false` e preserva o documento.

## 3. Mostrar filtros e paginação

Experimente `GET /api/products?ativo=true&precoMin=100&precoMax=1000&page=1&limit=5`. Explique que os parâmetros são validados e convertidos em filtros conhecidos; o cliente não envia operadores MongoDB diretamente. A listagem retorna `items`, `page`, `limit`, `total` e `totalPages`, e limita `limit` a 50.

Para demonstrar regex, compare `termo=monitor` com `termo=.*`; caracteres especiais são escapados, portanto o termo é tratado literalmente.

## 4. Explicar modelagem e aggregation

Product guarda `categoriaId` como referência a Category, que pode ser compartilhada e atualizada independentemente. Tags são pequenas e pertencem ao produto, por isso podem ficar incorporadas no documento.

Consulte `GET /api/reports/stock-by-category`. O relatório mostra o nome e ID da categoria, produtos ativos, unidades em estoque e valor total calculado por `preco × estoque`. O pipeline filtra produtos ativos, agrupa por categoria, relaciona os dados de Category e ordena o resultado.

## 5. Apresentar segurança e monitoramento

Mostre que `.env` está no `.gitignore`, que a URI não aparece nos logs e que erros internos não retornam stack trace. Aponte a lista permitida de campos em `product.service.ts` e de filtros em `query-builders.ts`. Para Atlas, use usuário dedicado com acesso somente ao banco da avaliação.

No `mongosh`, execute:

```javascript
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } })
  .explain("executionStats")
```

Explique `executionTimeMillis`, `totalDocsExamined`, `totalKeysExamined` e o estágio do plano (`COLLSCAN` ou um plano que use índice). As métricas registradas em `EVIDENCIAS.md` foram medidas com dados temporários e variam conforme os dados e o ambiente.

## 6. Apresentar backup e restauração

Mostre o backup em `template/backup` e a restauração no banco local separado `avaliacao_nosql_dsm_restore`. Confirme as coleções e a quantidade de documentos com MongoDB Compass ou `mongosh`. O usuário e a turma devem confirmar o banco de destino antes de repetir comandos.

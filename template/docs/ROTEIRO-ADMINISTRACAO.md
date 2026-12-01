# Roteiro orientado: segurança, monitoramento, backup e restauração

## Segurança
- Verificar que .env está no .gitignore.
- Confirmar que a URI não aparece no código nem nos logs.
- Mostrar que a API aceita apenas campos e filtros previstos.
- Explicar usuário MongoDB com privilégio mínimo.
- Não usar credenciais reais no repositório ou em capturas.

### Onde os controles aparecem

- `../.env` guarda a URI local e está ignorado pelo Git; `../.env.example` contém apenas a configuração local de exemplo.
- `../src/config/env.ts` valida a porta e exige `MONGODB_URI` fora do ambiente de testes.
- `../src/config/database.ts` não imprime a URI nos logs.
- `../src/services/product.service.ts` valida ObjectIds, verifica a categoria e aceita apenas os campos previstos para criação e atualização.
- `../src/utils/query-builders.ts` converte uma lista permitida de filtros; não passa `req.query` diretamente ao MongoDB e escapa o termo da regex.
- `../src/middleware/error-handler.ts` retorna uma mensagem genérica para erros internos, sem stack trace nem detalhes de conexão.

Para MongoDB Atlas, use um usuário dedicado com acesso somente ao banco da avaliação (por exemplo, papel `readWrite` nesse banco). A URI local de exemplo não inclui autenticação.

## Monitoramento com explain
No mongosh:
```javascript
db.products.find({ ativo: true, preco: { $gte: 100, $lte: 1000 } })
  .explain("executionStats")
```
Registre executionTimeMillis, totalDocsExamined, totalKeysExamined e o estágio/plano observado.

Uma medição local com 12 documentos temporários retornou 2 documentos, examinou 12 documentos e 0 chaves de índice; o plano escolhido foi `COLLSCAN` e `executionTimeMillis` foi 1 ms. Os registros temporários foram removidos após a medição. Esses valores dependem dos dados e do ambiente.

O índice atual `{ categoriaId: 1, ativo: 1 }` atende consultas que começam por `categoriaId`. A consulta acima não filtra `categoriaId` e usa intervalo em `preco`, então esse índice não atende esse formato e o MongoDB examinou os documentos. Para consultas frequentes desse tipo em uma base maior, compare o `explain` antes e depois de avaliar um índice que comece por `ativo` e inclua `preco`; índices também consomem espaço e aumentam o custo de escrita. Consulte a documentação do MongoDB sobre [prefixos de índices compostos](https://www.mongodb.com/docs/manual/core/indexes/index-types/index-compound/) e [resultados do explain](https://www.mongodb.com/docs/manual/reference/explain-results/).

## Backup
```bash
mongodump --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm" --out="./backup"
```

## Restauração em outro banco de teste
```bash
mongorestore --uri="mongodb://127.0.0.1:27017/avaliacao_nosql_dsm_restore" ./backup/avaliacao_nosql_dsm
```
Nunca restaure sobre banco de produção durante a avaliação. Registre os comandos, o banco de destino e a confirmação da restauração.

## Problemas comuns

- `npm` não reconhecido: confirme a instalação do Node.js e abra um novo terminal.
- Falha de conexão MongoDB: confira a URI no `.env`, se o serviço está ativo, a rede e as permissões do usuário.
- Porta 3000 ocupada: consulte o professor antes de mudar as configurações comuns do laboratório.
- HTTP 400: confira o JSON, os campos e tipos aceitos, o ObjectId e os parâmetros de filtro.
- HTTP 404: confirme que o ID está correto e que o produto existe.
- HTTP 500: consulte o terminal do servidor; não exponha stack trace, URI ou credenciais.
- Categoria recusada ao criar produto: consulte categorias existentes e use um `categoriaId` válido.
- `mongodump` ou `mongorestore` não reconhecido: instale MongoDB Database Tools ou peça ao professor o procedimento alternativo.

# API de avaliação prática MongoDB DSM

API REST de catálogo de produtos implementada com Node.js, TypeScript, Express, Mongoose e MongoDB.

## Funcionalidades

- Modelagem de produtos e categorias com validações e referência por ObjectId.
- CRUD de produtos; exclusão lógica por desativação.
- Filtros de igualdade, comparação, intervalo, regex segura, AND/OR e existência de campo.
- Atualização com `$set` e ajuste de estoque com `$inc`.
- Paginação com ordenação estável e limite máximo de 50 itens.
- Relatório de estoque por categoria com Aggregation Framework.

## Preparação

1. Requer Node.js 20+ e MongoDB local ou Atlas.
2. Copie `.env.example` para `.env` e configure `MONGODB_URI`.
3. Execute `npm install`.
4. Inicie a API com `npm run dev`.
5. Confirme a conexão em `GET http://localhost:3000/api/health`.

O comando `npm run seed` apaga as coleções `products` e `categories` do banco configurado antes de carregar dados de demonstração. Use somente em banco de teste e conforme orientação do professor. Nunca versione `.env`, credenciais, dumps ou `node_modules`.

## Rotas principais

- `GET /api/health`
- `POST /api/products`
- `GET /api/products` (filtros e paginação)
- `GET /api/products/:id`
- `PATCH /api/products/:id`
- `DELETE /api/products/:id` (define `ativo=false`)
- `GET /api/reports/stock-by-category`

## Verificação

- `npm test`
- `npm run build`

Os testes e resultados da avaliação estão registrados em [`docs/EVIDENCIAS.md`](./docs/EVIDENCIAS.md). Consulte também os [endpoints e exemplos](./docs/ENDPOINTS-E-TESTES.md), a [modelagem](./docs/MODELAGEM.md), o [roteiro de administração](./docs/ROTEIRO-ADMINISTRACAO.md) e o [roteiro de demonstração](./docs/ROTEIRO-DEMONSTRACAO.md).

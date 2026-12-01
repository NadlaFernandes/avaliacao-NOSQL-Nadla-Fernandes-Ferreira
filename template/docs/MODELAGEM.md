# Modelagem mínima

## Category
- `_id`: ObjectId gerado pelo MongoDB.
- `nome`: string obrigatória e única.
- `descricao`: string opcional.
- `ativa`: boolean.
- `createdAt` / `updatedAt`: timestamps.

## Product
- `_id`: ObjectId.
- `nome`, `descricao`: strings.
- `preco`: number, não negativo.
- `estoque`: number, inteiro não negativo.
- `ativo`: boolean.
- `categoriaId`: ObjectId com referência a Category.
- `tags`: array de strings.
- `createdAt` / `updatedAt`: timestamps.

## Embedding x referencing

O projeto usa referencing entre Product e Category: cada produto guarda `categoriaId`, um ObjectId que aponta para Category.

### Referencing

- **Vantagem:** uma categoria pode ser compartilhada por muitos produtos e atualizada em um só documento.
- **Limitação:** para exibir dados da categoria junto ao produto, é necessário consultar a outra coleção, por exemplo com `populate` ou `$lookup`.

### Embedding

Embedding guarda dados relacionados dentro do próprio documento. É adequado para dados pequenos, pertencentes ao documento principal e normalmente lidos junto com ele, como as tags do produto ou um endereço histórico de um pedido.

- **Vantagem:** a leitura do documento principal já traz os dados incorporados, sem consulta adicional a outra coleção.
- **Limitação:** dados repetidos podem ficar inconsistentes quando precisam ser atualizados em vários documentos, e o documento pode crescer sem necessidade.

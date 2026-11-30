import mongoose from 'mongoose';
import { Category } from '../models/category.model';
import { Product } from '../models/product.model';
import { buildProductFilter } from '../utils/query-builders';
import { HttpError } from '../utils/http-error';
import { parsePagination } from '../utils/pagination';

const CREATE_FIELDS = new Set(['nome', 'descricao', 'preco', 'estoque', 'ativo', 'categoriaId', 'tags']);
const UPDATE_FIELDS = new Set(['nome', 'descricao', 'preco', 'ativo', 'categoriaId', 'tags', 'estoqueDelta']);

export { buildProductFilter };

function assertObjectId(id: string): void {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(400, 'ID do produto inválido.');
}

function assertBody(data: Record<string, unknown>): void {
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new HttpError(400, 'O corpo da requisição deve ser um objeto JSON.');
  }
}

function assertAllowedFields(data: Record<string, unknown>, allowed: Set<string>): void {
  const invalidField = Object.keys(data).find((key) => !allowed.has(key));
  if (invalidField) throw new HttpError(400, `Campo não permitido: ${invalidField}.`);
}

function mapValidationError(error: unknown): never {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    throw new HttpError(400, 'Os dados enviados são inválidos.');
  }
  throw error;
}

async function assertCategoryExists(categoryId: unknown): Promise<void> {
  if (typeof categoryId !== 'string' || !mongoose.isObjectIdOrHexString(categoryId)) {
    throw new HttpError(400, 'categoriaId deve ser um ObjectId válido.');
  }
  if (!(await Category.exists({ _id: categoryId }))) {
    throw new HttpError(400, 'A categoria informada não existe.');
  }
}

export async function createProduct(data: Record<string, unknown>) {
  assertBody(data);
  assertAllowedFields(data, CREATE_FIELDS);
  for (const field of ['nome', 'preco', 'categoriaId']) {
    if (data[field] === undefined || data[field] === null || data[field] === '') {
      throw new HttpError(400, `O campo ${field} é obrigatório.`);
    }
  }
  await assertCategoryExists(data.categoriaId);

  try {
    return await Product.create(data);
  } catch (error) {
    return mapValidationError(error);
  }
}

export async function getProductById(id: string) {
  assertObjectId(id);
  const product = await Product.findById(id);
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

export async function updateProduct(id: string, data: Record<string, unknown>) {
  assertObjectId(id);
  assertBody(data);
  assertAllowedFields(data, UPDATE_FIELDS);

  const { estoqueDelta, categoriaId, ...fieldsToSet } = data;
  const hasEstoqueDelta = Object.prototype.hasOwnProperty.call(data, 'estoqueDelta');
  if (Object.keys(fieldsToSet).length === 0 && !hasEstoqueDelta) {
    throw new HttpError(400, 'Informe ao menos um campo permitido para atualização.');
  }
  if (categoriaId !== undefined) await assertCategoryExists(categoriaId);

  const update: Record<string, Record<string, unknown>> = {};
  if (Object.keys(fieldsToSet).length > 0) update.$set = fieldsToSet;
  if (hasEstoqueDelta) {
    if (typeof estoqueDelta !== 'number' || !Number.isSafeInteger(estoqueDelta)) {
      throw new HttpError(400, 'estoqueDelta deve ser um número inteiro.');
    }
    update.$inc = { estoque: estoqueDelta };
  }

  const filter: Record<string, unknown> = { _id: id };
  if (typeof estoqueDelta === 'number' && estoqueDelta < 0) {
    filter.estoque = { $gte: Math.abs(estoqueDelta) };
  }

  try {
    const product = await Product.findOneAndUpdate(filter, update, { new: true, runValidators: true });
    if (product) return product;

    if (typeof estoqueDelta === 'number' && estoqueDelta < 0 && (await Product.exists({ _id: id }))) {
      throw new HttpError(400, 'O estoque não pode ficar negativo.');
    }
    throw new HttpError(404, 'Produto não encontrado.');
  } catch (error) {
    return mapValidationError(error);
  }
}

export async function deleteProduct(id: string) {
  assertObjectId(id);
  const product = await Product.findByIdAndUpdate(id, { $set: { ativo: false } }, { new: true, runValidators: true });
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

export async function listProducts(query: Record<string, unknown>) {
  const filter = buildProductFilter(query);
  const { page, limit, skip } = parsePagination(query.page, query.limit);
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function stockByCategory() {
  return Product.aggregate([
    { $match: { ativo: true } },
    {
      $group: {
        _id: '$categoriaId',
        quantidadeProdutos: { $sum: 1 },
        unidadesEstoque: { $sum: '$estoque' },
        valorTotalEstoque: { $sum: { $multiply: ['$preco', '$estoque'] } },
      },
    },
    {
      $lookup: {
        from: Category.collection.name,
        localField: '_id',
        foreignField: '_id',
        as: 'categoria',
      },
    },
    { $unwind: '$categoria' },
    {
      $project: {
        _id: 0,
        categoriaId: '$_id',
        categoriaNome: '$categoria.nome',
        quantidadeProdutos: 1,
        unidadesEstoque: 1,
        valorTotalEstoque: 1,
      },
    },
    { $sort: { categoriaNome: 1 } },
  ]);
}

import { FilterQuery } from 'mongoose';
import { HttpError } from './http-error';

type ProductFilter = FilterQuery<unknown>;

const FILTER_KEYS = new Set([
  'ativo',
  'estoqueMax',
  'precoMin',
  'precoMax',
  'termo',
  'modo',
  'somenteComDescricao',
  // Reservados para a paginação da etapa 5.
  'page',
  'limit',
]);

function queryString(query: Record<string, unknown>, key: string): string | undefined {
  const value = query[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw new HttpError(400, `O parâmetro ${key} deve ser único e textual.`);
  return value.trim();
}

function parseBoolean(value: string, key: string): boolean {
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new HttpError(400, `${key} deve ser true ou false.`);
}

function parseNumber(value: string, key: string): number {
  if (!/^\d+(?:\.\d+)?$/.test(value)) throw new HttpError(400, `${key} deve ser um número não negativo.`);
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new HttpError(400, `${key} deve ser um número válido.`);
  return parsed;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Constrói filtros somente com parâmetros conhecidos; nunca aceita operadores do cliente. */
export function buildProductFilter(query: Record<string, unknown>): ProductFilter {
  for (const key of Object.keys(query)) {
    if (!FILTER_KEYS.has(key)) throw new HttpError(400, `Parâmetro de filtro não permitido: ${key}.`);
  }

  const clauses: ProductFilter[] = [];
  const ativo = queryString(query, 'ativo');
  if (ativo !== undefined) clauses.push({ ativo: parseBoolean(ativo, 'ativo') });

  const estoqueMax = queryString(query, 'estoqueMax');
  if (estoqueMax !== undefined) {
    const value = parseNumber(estoqueMax, 'estoqueMax');
    if (!Number.isInteger(value)) throw new HttpError(400, 'estoqueMax deve ser um número inteiro.');
    clauses.push({ estoque: { $lte: value } });
  }

  const precoMin = queryString(query, 'precoMin');
  const precoMax = queryString(query, 'precoMax');
  const priceRange: Record<string, number> = {};
  if (precoMin !== undefined) priceRange.$gte = parseNumber(precoMin, 'precoMin');
  if (precoMax !== undefined) priceRange.$lte = parseNumber(precoMax, 'precoMax');
  if (precoMin !== undefined && precoMax !== undefined && priceRange.$gte > priceRange.$lte) {
    throw new HttpError(400, 'precoMin não pode ser maior que precoMax.');
  }
  if (Object.keys(priceRange).length > 0) clauses.push({ preco: priceRange });

  const termo = queryString(query, 'termo');
  if (termo !== undefined) {
    if (termo.length < 1 || termo.length > 50) throw new HttpError(400, 'termo deve ter entre 1 e 50 caracteres.');
    const regex = new RegExp(escapeRegex(termo), 'i');
    clauses.push({ $or: [{ nome: regex }, { descricao: regex }] });
  }

  const somenteComDescricao = queryString(query, 'somenteComDescricao');
  if (somenteComDescricao !== undefined) {
    clauses.push({ descricao: { $exists: parseBoolean(somenteComDescricao, 'somenteComDescricao') } });
  }

  const modo = queryString(query, 'modo');
  if (modo !== undefined && modo !== 'e' && modo !== 'ou') {
    throw new HttpError(400, 'modo deve ser e ou ou.');
  }

  if (clauses.length === 0) return {};
  if (clauses.length === 1) return clauses[0];
  return modo === 'ou' ? { $or: clauses } : { $and: clauses };
}

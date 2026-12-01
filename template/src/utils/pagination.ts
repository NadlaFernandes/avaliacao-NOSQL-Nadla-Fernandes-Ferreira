import { HttpError } from './http-error';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

function parsePositiveInteger(value: unknown, name: string, fallback: number): number {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) {
    throw new HttpError(400, `${name} deve ser um número inteiro positivo.`);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new HttpError(400, `${name} deve ser um número inteiro positivo.`);
  }
  return parsed;
}

/** Retorna os valores de paginação; limit acima de 50 é reduzido ao máximo permitido. */
export function parsePagination(page?: unknown, limit?: unknown) {
  const parsedPage = parsePositiveInteger(page, 'page', DEFAULT_PAGE);
  const parsedLimit = Math.min(parsePositiveInteger(limit, 'limit', DEFAULT_LIMIT), MAX_LIMIT);
  const skip = (parsedPage - 1) * parsedLimit;
  if (!Number.isSafeInteger(skip)) throw new HttpError(400, 'page está fora do intervalo permitido.');

  return { page: parsedPage, limit: parsedLimit, skip };
}

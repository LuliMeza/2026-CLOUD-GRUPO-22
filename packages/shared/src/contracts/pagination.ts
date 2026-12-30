import { z } from "zod";

/*
 * Listados paginados: todos reciben `page` y `pageSize` y responden { items, total, page, pageSize }.
 *
 * Los parámetros viajan en la query como texto: un número va con `queryInt`, que lo convierte.
 */

export const DEFAULT_PAGE_SIZE = 8;
export const MAX_PAGE_SIZE = 100;

/** Clave de cualquier parámetro de consulta inválido: no viene de un campo que el usuario complete. */
export const QUERY_ISSUE = "queryInvalid";

/** Número entero de la query, dentro de un rango. */
export const queryInt = (min: number, max: number) =>
  z.coerce.number<number>(QUERY_ISSUE).int(QUERY_ISSUE).min(min, QUERY_ISSUE).max(max, QUERY_ISSUE);

/** Parámetros de paginación, para sumar a los filtros de cada listado. */
export const paginationQuery = {
  page: queryInt(1, 1_000_000).default(1),
  pageSize: queryInt(1, MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
};

/** Respuesta de un listado paginado. */
export const paginated = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    /** Total de resultados con los filtros aplicados, no solo los de esta página. */
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
  });

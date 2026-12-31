import {
  parseProblem,
  problem,
  type EndpointBody,
  type EndpointContract,
  type EndpointErrorCode,
  type EndpointResponse,
  type Problem,
} from "@cloud-grupo-22/shared";

/**
 * Cliente HTTP único: todo pedido a la API pasa por `callEndpoint(contrato, cuerpo, params)`.
 *
 * - En un GET, el cuerpo del contrato viaja como query. `params` completa la ruta (`/materias/:id`).
 * - El cuerpo y la respuesta salen tipados del contrato de @cloud-grupo-22/shared.
 * - Un error de la API llega como Problem Details; se devuelve su `code`, que solo puede
 *   ser uno de los declarados en el contrato. Si el back manda algo fuera de contrato (otro
 *   código, un HTML de un proxy, un JSON que no es Problem), se trata como INTERNAL_ERROR y
 *   se avisa en la consola de desarrollo.
 * - AUTH_SESSION_REQUIRED no llega a la pantalla: lleva al login.
 * - Sin respuesta (sin red, CORS, servidor caído) devuelve NETWORK_ERROR, que no es del
 *   catálogo porque no lo manda el back.
 */

/** Errores que arma el cliente, no el back. */
export const CLIENT_ERROR_CODES = ["NETWORK_ERROR"] as const;
export type ClientErrorCode = (typeof CLIENT_ERROR_CODES)[number];

export type ApiResult<C extends EndpointContract> =
  | { ok: true; data: EndpointResponse<C> }
  | { ok: false; code: EndpointErrorCode<C> | ClientErrorCode; problem: Problem | null };

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
const LOGIN_PATH = "/login";
const isDev = process.env.NODE_ENV !== "production";

function outOfContract<C extends EndpointContract>(contract: C, reason: string, detail?: unknown): ApiResult<C> {
  if (isDev) console.error(`[api] ${contract.id}: respuesta fuera de contrato (${reason})`, detail);
  return { ok: false, code: "INTERNAL_ERROR", problem: problem("INTERNAL_ERROR") };
}

/** Completa los `:param` de la ruta y, en un GET, suma la query. Los filtros vacíos no viajan. */
function buildUrl(contract: EndpointContract, body: unknown, params: Record<string, string>): string {
  const path = contract.path.replace(/:(\w+)/g, (_, name: string) => {
    const value = params[name];
    if (!value) throw new Error(`${contract.id}: falta el parámetro "${name}" de la ruta`);
    return encodeURIComponent(value);
  });
  if (contract.method !== "GET") return `${API_URL}${path}`;

  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(body ?? {})) {
    if (value !== undefined && value !== "") query.set(name, String(value));
  }
  return `${API_URL}${path}${query.size > 0 ? `?${query}` : ""}`;
}

export async function callEndpoint<C extends EndpointContract>(
  contract: C,
  body: EndpointBody<C>,
  params: Record<string, string> = {},
): Promise<ApiResult<C>> {
  const url = buildUrl(contract, body, params);

  // Mocks solo si se pidieron explícitamente (NEXT_PUBLIC_API_MOCKING=enabled). Sin la
  // variable, el chunk de msw queda en el build pero nunca se descarga.
  if (process.env.NEXT_PUBLIC_API_MOCKING === "enabled") {
    const { enableMocking } = await import("@/mocks");
    await enableMocking();
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: contract.method,
      headers: { "Content-Type": "application/json", Accept: "application/json, application/problem+json" },
      credentials: "include",
      body: contract.method === "GET" ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, code: "NETWORK_ERROR", problem: null };
  }

  const json: unknown = await response.json().catch(() => null);

  if (response.ok) {
    const parsed = contract.response.safeParse(json);
    if (!parsed.success) return outOfContract(contract, "respuesta correcta con otra forma", parsed.error.issues);
    return { ok: true, data: parsed.data as EndpointResponse<C> };
  }

  const p = parseProblem(json);
  // Sin sesión o vencida: al login desde cualquier pantalla. Se mira el código y no el status,
  // porque el login también responde 401. La recarga completa descarta los datos del usuario
  // anterior; la promesa queda pendiente para que la pantalla no muestre un error al irse.
  if (p?.code === "AUTH_SESSION_REQUIRED" && typeof window !== "undefined") {
    window.location.replace(LOGIN_PATH);
    return new Promise<never>(() => {});
  }
  if (!p) return outOfContract(contract, `status ${response.status} sin Problem Details`, json);
  if (!(contract.errors as readonly string[]).includes(p.code)) {
    return outOfContract(contract, `código ${p.code} no declarado en el contrato`, p);
  }
  return { ok: false, code: p.code as EndpointErrorCode<C>, problem: p };
}

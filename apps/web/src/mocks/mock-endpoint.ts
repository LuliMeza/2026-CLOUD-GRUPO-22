import { delay, http, HttpResponse } from "msw";
import type { z } from "zod";
import {
  PROBLEM_CONTENT_TYPE,
  problem,
  problemFromZodError,
  type EndpointContract,
  type EndpointErrorCode,
  type EndpointResponse,
  type Problem,
  type ProblemExtras,
} from "@cloud-grupo-22/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export type MockReply<C extends EndpointContract> =
  | { ok: true; data: EndpointResponse<C> }
  | { ok: false; code: EndpointErrorCode<C>; extras?: ProblemExtras };

export const ok = <C extends EndpointContract>(data: EndpointResponse<C>): MockReply<C> => ({ ok: true, data });

function problemResponse(p: Problem) {
  const headers: Record<string, string> = { "Content-Type": PROBLEM_CONTENT_TYPE };
  if (p.retryAfterSeconds) headers["Retry-After"] = String(p.retryAfterSeconds);
  return HttpResponse.json(p, { status: p.status, headers });
}

const METHODS = { GET: http.get, POST: http.post, PUT: http.put, PATCH: http.patch, DELETE: http.delete };

/** Handler de msw armado desde un contrato. `params` trae los `:param` de la ruta. */
export function mockEndpoint<C extends EndpointContract>(
  contract: C,
  resolve: (body: z.output<C["body"]>, params: Record<string, string>) => MockReply<C>,
  delayMs = 1200,
) {
  return METHODS[contract.method](`${API_URL}${contract.path}`, async ({ request, params }) => {
    await delay(delayMs);
    // En un GET el cuerpo del contrato son los parámetros de la query, como en el back.
    const raw: unknown =
      contract.method === "GET"
        ? Object.fromEntries(new URL(request.url).searchParams)
        : await request.json().catch(() => ({}));
    const parsed = contract.body.safeParse(raw);
    if (!parsed.success) return problemResponse(problemFromZodError(parsed.error));

    const reply = resolve(parsed.data as z.output<C["body"]>, params as Record<string, string>);
    if (reply.ok) return HttpResponse.json(contract.response.parse(reply.data) as Record<string, unknown>, { status: contract.successStatus });
    return problemResponse(problem(reply.code, reply.extras));
  });
}

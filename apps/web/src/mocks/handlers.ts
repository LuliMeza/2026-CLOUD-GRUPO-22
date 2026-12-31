import { delay, http, HttpResponse } from "msw";
import {
  forgotPasswordEndpoint,
  LOGIN_LOCK_SECONDS,
  LOGIN_MAX_FAILED_ATTEMPTS,
  loginEndpoint,
  OTP_LOCK_SECONDS,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_SECONDS,
  logoutEndpoint,
  meEndpoint,
  PROBLEM_CONTENT_TYPE,
  problem,
  problemFromZodError,
  registerEndpoint,
  resendCodeEndpoint,
  resetPasswordEndpoint,
  verifyEmailEndpoint,
  type EndpointBody,
  type EndpointContract,
  type EndpointErrorCode,
  type EndpointResponse,
  type CurrentUser,
  type Problem,
  type ProblemExtras,
} from "@cloud-grupo-22/shared";

/**
 * API simulada, SOLO para desarrollo (NEXT_PUBLIC_API_MOCKING=enabled).
 *
 * Cada handler sale de un contrato de @cloud-grupo-22/shared: misma ruta, valida el cuerpo
 * con el mismo esquema (y responde VALIDATION_FAILED como el back), y solo puede responder
 * con la forma de respuesta del contrato o con uno de sus errores declarados — un código que
 * no está en el contrato no compila.
 *
 * Qué email o código dispara cada caso (sirve con cualquier dominio; lo que cuenta es la parte antes de @):
 *
 * LOGIN
 *   sin-verificar@…  → AUTH_EMAIL_NOT_VERIFIED
 *   bloqueado@…      → AUTH_LOGIN_LOCKED (15 minutos)
 *   caido@…          → INTERNAL_ERROR
 *   otro             → ok con la contraseña "aulaclara"; si no, AUTH_INVALID_CREDENTIALS;
 *                      al 5.º intento fallido seguido, AUTH_LOGIN_LOCKED con 15 min de espera
 *   El rol sale del email: admin@… → administrador; jefe@… → jefe con dos departamentos;
 *   jefe-uno@… → jefe con uno solo; otro → alumno.
 *
 * SESIÓN (se guarda en localStorage, así sobrevive a una recarga)
 *   sin ingresar     → AUTH_SESSION_REQUIRED, y el cliente lleva al login
 *
 * CREAR CUENTA (el cliente ya rechaza emails que no son @alu.frlp.utn.edu.ar)
 *   existe@…         → AUTH_EMAIL_TAKEN
 *   dominio@…        → AUTH_EMAIL_DOMAIN_NOT_ALLOWED (el back rechaza el dominio)
 *   caido@…          → INTERNAL_ERROR
 *   otro             → 201
 *
 * CONFIRMAR EMAIL (paso 2 del registro: /registro?paso=2&email=…)
 *   código 123456    → ok
 *   código 000000    → AUTH_OTP_EXPIRED
 *   bloqueado@…      → AUTH_OTP_TOO_MANY_ATTEMPTS sin espera (el front usa la regla: 10 min)
 *   otro código      → AUTH_OTP_INVALID; al 5.º intento, AUTH_OTP_TOO_MANY_ATTEMPTS con 10 min de espera
 *
 * REENVIAR CÓDIGO
 *   espera@…         → AUTH_OTP_RESEND_TOO_SOON (con espera de 45 s)
 *   otro             → 202, se puede pedir otro en 60 s
 *
 * RECUPERAR CONTRASEÑA (cualquier dominio; /recuperar-contrasena)
 *   pedido: espera@… → AUTH_OTP_RESEND_TOO_SOON (45 s); caido@… → INTERNAL_ERROR; otro → 202,
 *           exista o no la cuenta (no se revela)
 *   cambio: código 123456 → ok; 000000 → AUTH_OTP_EXPIRED; bloqueado@… → AUTH_OTP_TOO_MANY_ATTEMPTS;
 *           otro código → AUTH_OTP_INVALID; al 5.º intento, AUTH_OTP_TOO_MANY_ATTEMPTS con 10 min
 *
 * La demora deja ver los estados de carga.
 */
export const MOCK_PASSWORD = "aulaclara";
export const MOCK_OTP_OK = "123456";
export const MOCK_OTP_EXPIRED = "000000";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

type MockReply<C extends EndpointContract> =
  | { ok: true; data: EndpointResponse<C> }
  | { ok: false; code: EndpointErrorCode<C>; extras?: ProblemExtras };

const ok = <C extends EndpointContract>(data: EndpointResponse<C>): MockReply<C> => ({ ok: true, data });

function problemResponse(p: Problem) {
  const headers: Record<string, string> = { "Content-Type": PROBLEM_CONTENT_TYPE };
  if (p.retryAfterSeconds) headers["Retry-After"] = String(p.retryAfterSeconds);
  return HttpResponse.json(p, { status: p.status, headers });
}

const METHODS = { GET: http.get, POST: http.post, PUT: http.put, PATCH: http.patch, DELETE: http.delete };

/** Handler de msw armado desde un contrato. */
function mockEndpoint<C extends EndpointContract>(
  contract: C,
  resolve: (body: EndpointBody<C>) => MockReply<C>,
  delayMs = 1200,
) {
  return METHODS[contract.method](`${API_URL}${contract.path}`, async ({ request }) => {
    await delay(delayMs);
    const raw: unknown = await request.json().catch(() => ({}));
    const parsed = contract.body.safeParse(raw);
    if (!parsed.success) return problemResponse(problemFromZodError(parsed.error));

    const reply = resolve(parsed.data as EndpointBody<C>);
    if (reply.ok) return HttpResponse.json(contract.response.parse(reply.data) as Record<string, unknown>, { status: contract.successStatus });
    return problemResponse(problem(reply.code, reply.extras));
  });
}

const SESSION_KEY = "aula-clara-mock-session";

const DEPARTAMENTOS = [
  { id: "sistemas", nombre: "Sistemas" },
  { id: "basicas", nombre: "Ciencias Básicas" },
];

/** Usuario simulado para un email: el rol sale de la parte antes de @. */
function mockUser(email: string): CurrentUser {
  switch (userOf(email)) {
    case "admin":
      return { email, role: "admin", nombre: "Ana", apellido: "Administradora", departamentos: [] };
    case "jefe":
      return { email, role: "jefe", nombre: "Julio", apellido: "Jefe", departamentos: DEPARTAMENTOS };
    case "jefe-uno":
      return { email, role: "jefe", nombre: "Julia", apellido: "Jefa", departamentos: DEPARTAMENTOS.slice(0, 1) };
    default:
      return { email, role: "alumno", nombre: null, apellido: null, departamentos: [] };
  }
}

const userOf = (email: string) => email.split("@")[0]?.toLowerCase() ?? "";

/** Intentos fallidos de login por email y hasta cuándo está bloqueado (en memoria, se reinicia al recargar). */
const loginLocks = new Map<string, { failed: number; until?: number }>();

/** Intentos fallidos de código por email (en memoria, se reinicia al recargar). */
const otpAttempts = new Map<string, number>();
/** Lo mismo para el código de Recuperar contraseña, que es aparte del de Crear cuenta. */
const resetAttempts = new Map<string, number>();

export const handlers = [
  mockEndpoint(loginEndpoint, ({ email, password }) => {
    switch (userOf(email)) {
      case "sin-verificar":
        return { ok: false, code: "AUTH_EMAIL_NOT_VERIFIED" };
      case "bloqueado":
        return { ok: false, code: "AUTH_LOGIN_LOCKED", extras: { retryAfterSeconds: LOGIN_LOCK_SECONDS } };
      case "caido":
        return { ok: false, code: "INTERNAL_ERROR" };
    }
    const lock = loginLocks.get(email);
    if (lock?.until && lock.until > Date.now()) {
      return { ok: false, code: "AUTH_LOGIN_LOCKED", extras: { retryAfterSeconds: Math.ceil((lock.until - Date.now()) / 1000) } };
    }
    if (password !== MOCK_PASSWORD) {
      const failed = (lock?.until ? 0 : (lock?.failed ?? 0)) + 1;
      if (failed < LOGIN_MAX_FAILED_ATTEMPTS) {
        loginLocks.set(email, { failed });
        return { ok: false, code: "AUTH_INVALID_CREDENTIALS" };
      }
      loginLocks.set(email, { failed, until: Date.now() + LOGIN_LOCK_SECONDS * 1000 });
      return { ok: false, code: "AUTH_LOGIN_LOCKED", extras: { retryAfterSeconds: LOGIN_LOCK_SECONDS } };
    }
    loginLocks.delete(email);
    localStorage.setItem(SESSION_KEY, email);
    return ok({ user: { email, role: mockUser(email).role } });
  }),

  mockEndpoint(
    meEndpoint,
    () => {
      const email = localStorage.getItem(SESSION_KEY);
      return email ? ok({ user: mockUser(email) }) : { ok: false, code: "AUTH_SESSION_REQUIRED" };
    },
    300,
  ),

  mockEndpoint(
    logoutEndpoint,
    () => {
      localStorage.removeItem(SESSION_KEY);
      return ok({});
    },
    300,
  ),

  mockEndpoint(registerEndpoint, ({ email }) => {
    switch (userOf(email)) {
      case "existe":
        return { ok: false, code: "AUTH_EMAIL_TAKEN" };
      case "dominio":
        return { ok: false, code: "AUTH_EMAIL_DOMAIN_NOT_ALLOWED" };
      case "caido":
        return { ok: false, code: "INTERNAL_ERROR" };
    }
    return ok({ email });
  }),

  mockEndpoint(verifyEmailEndpoint, ({ email, code }) => {
    if (userOf(email) === "bloqueado") return { ok: false, code: "AUTH_OTP_TOO_MANY_ATTEMPTS" };
    if (code === MOCK_OTP_EXPIRED) return { ok: false, code: "AUTH_OTP_EXPIRED" };
    if (code === MOCK_OTP_OK) {
      otpAttempts.delete(email);
      localStorage.setItem(SESSION_KEY, email);
      return ok({ user: { email, role: "alumno" } });
    }
    const attempts = (otpAttempts.get(email) ?? 0) + 1;
    otpAttempts.set(email, attempts);
    return attempts >= OTP_MAX_ATTEMPTS
      ? { ok: false, code: "AUTH_OTP_TOO_MANY_ATTEMPTS", extras: { retryAfterSeconds: OTP_LOCK_SECONDS } }
      : { ok: false, code: "AUTH_OTP_INVALID" };
  }),

  mockEndpoint(resendCodeEndpoint, ({ email }) => {
    if (userOf(email) === "espera") return { ok: false, code: "AUTH_OTP_RESEND_TOO_SOON", extras: { retryAfterSeconds: 45 } };
    otpAttempts.delete(email);
    return ok({ retryAfterSeconds: OTP_RESEND_SECONDS });
  }),

  // Recuperar contraseña (HU-02): el pedido responde igual con cualquier email, exista o no.
  mockEndpoint(forgotPasswordEndpoint, ({ email }) => {
    if (userOf(email) === "espera") return { ok: false, code: "AUTH_OTP_RESEND_TOO_SOON", extras: { retryAfterSeconds: 45 } };
    if (userOf(email) === "caido") return { ok: false, code: "INTERNAL_ERROR" };
    resetAttempts.delete(email);
    return ok({ retryAfterSeconds: OTP_RESEND_SECONDS });
  }),

  mockEndpoint(resetPasswordEndpoint, ({ email, code }) => {
    if (userOf(email) === "bloqueado") return { ok: false, code: "AUTH_OTP_TOO_MANY_ATTEMPTS", extras: { retryAfterSeconds: OTP_LOCK_SECONDS } };
    if (code === MOCK_OTP_EXPIRED) return { ok: false, code: "AUTH_OTP_EXPIRED" };
    if (code === MOCK_OTP_OK) {
      resetAttempts.delete(email);
      return ok({});
    }
    const attempts = (resetAttempts.get(email) ?? 0) + 1;
    resetAttempts.set(email, attempts);
    return attempts >= OTP_MAX_ATTEMPTS
      ? { ok: false, code: "AUTH_OTP_TOO_MANY_ATTEMPTS", extras: { retryAfterSeconds: OTP_LOCK_SECONDS } }
      : { ok: false, code: "AUTH_OTP_INVALID" };
  }),
];

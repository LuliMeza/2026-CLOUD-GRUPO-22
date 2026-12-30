import { z } from "zod";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendCodeSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "../schemas/auth.js";
import { defineEndpoint } from "./define.js";

/*
 * Contratos de autenticación (HU-01 y HU-02). Las rutas y las respuestas correctas son
 * una propuesta del front: el back los implementa contra este archivo (TASK-014, bloque 5)
 * y, si algo cambia, se cambia acá primero.
 *
 * Contexto (TASK-004): contraseña propia, sin SSO; el email se confirma con un código de
 * 6 dígitos (Email OTP de Neon Auth). La sesión queda en una cookie que pone el back.
 */

/** Roles de la aplicación (TASK-004). */
export const USER_ROLES = ["alumno", "jefe", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const sessionUserSchema = z.object({
  email: z.email(),
  role: z.enum(USER_ROLES),
});
export type SessionUser = z.infer<typeof sessionUserSchema>;

export const loginEndpoint = defineEndpoint({
  id: "auth.login",
  method: "POST",
  path: "/auth/login",
  summary: "Ingresa con email y contraseña; deja la sesión en una cookie.",
  body: loginSchema,
  successStatus: 200,
  response: z.object({ user: sessionUserSchema }),
  errors: ["AUTH_INVALID_CREDENTIALS", "AUTH_EMAIL_NOT_VERIFIED", "AUTH_LOGIN_LOCKED"],
});

export const registerEndpoint = defineEndpoint({
  id: "auth.register",
  method: "POST",
  path: "/auth/register",
  summary: "Crea la cuenta de un alumno (paso 1 de 2) y le manda el código al email.",
  body: registerSchema,
  successStatus: 201,
  response: z.object({ email: z.email() }),
  errors: ["AUTH_EMAIL_DOMAIN_NOT_ALLOWED", "AUTH_EMAIL_TAKEN"],
});

export const verifyEmailEndpoint = defineEndpoint({
  id: "auth.verifyEmail",
  method: "POST",
  path: "/auth/verify-email",
  summary: "Confirma el email con el código (paso 2 de 2); deja la sesión en una cookie.",
  body: verifyEmailSchema,
  successStatus: 200,
  response: z.object({ user: sessionUserSchema }),
  errors: ["AUTH_OTP_INVALID", "AUTH_OTP_EXPIRED", "AUTH_OTP_TOO_MANY_ATTEMPTS"],
});

export const resendCodeEndpoint = defineEndpoint({
  id: "auth.resendCode",
  method: "POST",
  path: "/auth/resend-code",
  summary:
    "Manda un código nuevo e invalida el anterior. Responde igual exista o no la cuenta, para no revelar qué emails están registrados.",
  body: resendCodeSchema,
  successStatus: 202,
  response: z.object({
    /** Segundos hasta que se pueda pedir otro, si la regla está definida (TASK-017). */
    retryAfterSeconds: z.number().int().positive().optional(),
  }),
  errors: ["AUTH_OTP_RESEND_TOO_SOON"],
});

export const forgotPasswordEndpoint = defineEndpoint({
  id: "auth.forgotPassword",
  method: "POST",
  path: "/auth/forgot-password",
  summary:
    "Pide el código para restablecer la contraseña (paso 1 de 2). Acepta cualquier usuario registrado y responde igual exista o no la cuenta, para no revelar qué emails están registrados.",
  body: forgotPasswordSchema,
  successStatus: 202,
  response: z.object({
    /** Segundos hasta que se pueda pedir otro código. */
    retryAfterSeconds: z.number().int().positive().optional(),
  }),
  errors: ["AUTH_OTP_RESEND_TOO_SOON"],
});

export const resetPasswordEndpoint = defineEndpoint({
  id: "auth.resetPassword",
  method: "POST",
  path: "/auth/reset-password",
  summary:
    "Cambia la contraseña con el código (paso 2 de 2). No inicia sesión: el usuario ingresa con la contraseña nueva.",
  body: resetPasswordSchema,
  successStatus: 200,
  response: z.object({}),
  errors: ["AUTH_OTP_INVALID", "AUTH_OTP_EXPIRED", "AUTH_OTP_TOO_MANY_ATTEMPTS"],
});

/** El usuario de la sesión, con lo que necesitan los layouts. */
export const currentUserSchema = sessionUserSchema.extend({
  /** `null` en los alumnos que todavía no lo cargaron: el registro solo pide email y contraseña. */
  nombre: z.string().nullable(),
  apellido: z.string().nullable(),
  /** Departamentos a cargo; vacío si el usuario no es jefe. */
  departamentos: z.array(z.object({ id: z.string(), nombre: z.string() })),
});
export type CurrentUser = z.infer<typeof currentUserSchema>;

export const meEndpoint = defineEndpoint({
  id: "auth.me",
  method: "GET",
  path: "/auth/me",
  summary: "Devuelve el usuario de la sesión, con sus departamentos si es jefe.",
  body: z.object({}),
  successStatus: 200,
  response: z.object({ user: currentUserSchema }),
  errors: ["AUTH_SESSION_REQUIRED"],
});

export const logoutEndpoint = defineEndpoint({
  id: "auth.logout",
  method: "POST",
  path: "/auth/logout",
  summary: "Cierra la sesión y borra la cookie. Responde igual si ya no había sesión.",
  body: z.object({}),
  successStatus: 200,
  response: z.object({}),
  errors: [],
});

/** Todos los contratos de auth, en el orden del flujo. */
export const AUTH_ENDPOINTS = [
  loginEndpoint,
  registerEndpoint,
  verifyEmailEndpoint,
  resendCodeEndpoint,
  forgotPasswordEndpoint,
  resetPasswordEndpoint,
  meEndpoint,
  logoutEndpoint,
] as const;

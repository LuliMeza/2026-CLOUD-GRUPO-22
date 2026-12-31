import { z } from "zod";

/*
 * Esquemas de autenticación compartidos por el front (formularios) y el back (validación
 * del cuerpo de cada pedido).
 *
 * Convención: el `message` de cada regla NO es un texto para el usuario, es una clave
 * estable (ver *_ISSUES). El front traduce la clave a un texto (con voseo, versión larga
 * y corta); el back la devuelve tal cual en los errores por campo. Así un cambio de texto
 * nunca toca este paquete, y una clave nueva obliga a los dos lados a manejarla.
 */

/**
 * Dominio de los emails de alumnos (HU-01). Es el único que admite Crear cuenta. El login y la
 * recuperación de contraseña aceptan cualquier email con formato válido, porque los jefes y
 * autoridades se dan de alta desde dentro del sistema con otro dominio (TASK-016, HU-02).
 */
export const STUDENT_EMAIL_DOMAIN = "alu.frlp.utn.edu.ar";

function isEmail(value: string): boolean {
  return z.email().safeParse(value).success;
}

/**
 * Un email que parece de alumno (dominio que empieza con "alu.frlp") pero no termina en
 * el dominio completo, ej. "nombre@alu.frlp". Se distingue de otro dominio (ej. gmail.com)
 * para sugerir "te falta terminar el email" en vez de "no es de alumno".
 */
export function isIncompleteStudentEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return domain.startsWith("alu.frlp") && domain !== STUDENT_EMAIL_DOMAIN;
}

/** El alta es solo para alumnos (HU-01): email válido y del dominio de alumnos. */
export function isStudentEmail(email: string): boolean {
  return isEmail(email) && email.toLowerCase().endsWith(`@${STUDENT_EMAIL_DOMAIN}`);
}

/* --------------------------------- Login --------------------------------- */

/**
 * Bloqueo por intentos fallidos (TASK-007): tras `LOGIN_MAX_FAILED_ATTEMPTS` intentos
 * fallidos seguidos con el mismo email, el ingreso se bloquea `LOGIN_LOCK_SECONDS`.
 * El back responde 429 `AUTH_LOGIN_LOCKED` con `retryAfterSeconds`.
 */
export const LOGIN_MAX_FAILED_ATTEMPTS = 5;
export const LOGIN_LOCK_SECONDS = 15 * 60;

/** Claves que puede devolver la validación del login. */
export const LOGIN_ISSUES = ["emailRequired", "emailIncompleteStudent", "emailInvalid", "passwordRequired"] as const;
export type LoginIssue = (typeof LOGIN_ISSUES)[number];

const issue = <T extends string>(key: T) => ({ message: key });
/** Igual que `issue`, pero corta las reglas siguientes del campo: un campo vacío informa solo "requerido". */
const required = <T extends string>(key: T) => ({ message: key, abort: true });

/** Cuerpo de `POST /auth/login` y formulario de login (son lo mismo). */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, required<LoginIssue>("emailRequired"))
    .superRefine((email, ctx) => {
      if (isIncompleteStudentEmail(email)) {
        ctx.addIssue({ code: "custom", ...issue<LoginIssue>("emailIncompleteStudent") });
      } else if (!isEmail(email)) {
        ctx.addIssue({ code: "custom", ...issue<LoginIssue>("emailInvalid") });
      }
    }),
  password: z.string().min(1, issue<LoginIssue>("passwordRequired")),
  remember: z.boolean(),
});

export type LoginValues = z.infer<typeof loginSchema>;

/* ------------------------------ Crear cuenta ------------------------------ */

/**
 * Largo mínimo de la contraseña (TASK-007). Sin reglas de composición (mayúsculas, números,
 * símbolos): NIST SP 800-63B las desaconseja. Solo se exige al crear la cuenta, no al ingresar.
 */
export const PASSWORD_MIN_LENGTH = 8;

/** Claves que puede devolver la validación de Crear cuenta. */
export const REGISTER_ISSUES = [
  "emailRequired",
  "emailNotStudent",
  "passwordRequired",
  "passwordTooShort",
  "passwordMismatch",
] as const;
export type RegisterIssue = (typeof REGISTER_ISSUES)[number];

/** La contraseña nueva de Crear cuenta y de Recuperar contraseña: mismo largo mínimo en los dos. */
const passwordField = z
  .string()
  .min(1, required<RegisterIssue>("passwordRequired"))
  .min(PASSWORD_MIN_LENGTH, issue<RegisterIssue>("passwordTooShort"));

/** Cuerpo de `POST /auth/register`. */
export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, required<RegisterIssue>("emailRequired"))
    .refine(isStudentEmail, issue<RegisterIssue>("emailNotStudent")),
  password: passwordField,
});

export type RegisterValues = z.infer<typeof registerSchema>;

/**
 * Formulario de Crear cuenta: el cuerpo más "Repetí la contraseña", que solo existe en el
 * cliente (no viaja al back).
 */
export const registerFormSchema = registerSchema
  .extend({ passwordConfirm: z.string() })
  .refine((v) => v.password === v.passwordConfirm, {
    ...issue<RegisterIssue>("passwordMismatch"),
    path: ["passwordConfirm"],
  });

export type RegisterFormValues = z.infer<typeof registerFormSchema>;

/* ----------------------- Verificación del email (OTP) ----------------------- */

/** Largo del código que se manda por email (TASK-004: Email OTP de 6 dígitos). */
export const OTP_LENGTH = 6;

/**
 * Reglas del código (TASK-017), iguales para confirmar el email y para recuperar la contraseña:
 * - vale `OTP_TTL_SECONDS` desde que se manda; después, 410 `AUTH_OTP_EXPIRED`;
 * - al `OTP_MAX_ATTEMPTS`.º intento incorrecto se bloquea `OTP_LOCK_SECONDS`: hasta que termine no se
 *   puede usar ni pedir otro (429 `AUTH_OTP_TOO_MANY_ATTEMPTS` con `retryAfterSeconds`);
 * - entre un envío y el siguiente pasan `OTP_RESEND_SECONDS` (429 `AUTH_OTP_RESEND_TOO_SOON` con
 *   `retryAfterSeconds`).
 */
export const OTP_TTL_SECONDS = 15 * 60;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_LOCK_SECONDS = 10 * 60;
export const OTP_RESEND_SECONDS = 60;

/** Claves que puede devolver la validación del paso 2 (confirmar el email). */
export const VERIFY_EMAIL_ISSUES = ["emailRequired", "emailInvalid", "codeRequired", "codeFormat"] as const;
export type VerifyEmailIssue = (typeof VERIFY_EMAIL_ISSUES)[number];

const emailField = z
  .string()
  .trim()
  .min(1, required<VerifyEmailIssue>("emailRequired"))
  .refine(isEmail, issue<VerifyEmailIssue>("emailInvalid"));

const codeField = z
  .string()
  .trim()
  .min(1, required<VerifyEmailIssue>("codeRequired"))
  .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), issue<VerifyEmailIssue>("codeFormat"));

/** Cuerpo de `POST /auth/verify-email` y formulario del paso 2 (el email viene del paso 1). */
export const verifyEmailSchema = z.object({ email: emailField, code: codeField });

export type VerifyEmailValues = z.infer<typeof verifyEmailSchema>;

/** Cuerpo de `POST /auth/resend-code`. */
export const resendCodeSchema = z.object({ email: emailField });

export type ResendCodeValues = z.infer<typeof resendCodeSchema>;

/* ------------------------ Recuperar contraseña (HU-02) ------------------------ */

/**
 * Cuerpo de `POST /auth/forgot-password`: cualquier email con formato válido, de cualquier
 * dominio (los jefes y autoridades también la recuperan). Es el mismo cuerpo que el reenvío del
 * código, y comparte sus claves de error.
 */
export const forgotPasswordSchema = z.object({ email: emailField });

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

/** Claves que puede devolver la validación del cambio de contraseña. */
export const RESET_PASSWORD_ISSUES = [
  ...VERIFY_EMAIL_ISSUES,
  "passwordRequired",
  "passwordTooShort",
  "passwordMismatch",
] as const;
export type ResetPasswordIssue = (typeof RESET_PASSWORD_ISSUES)[number];

/** Cuerpo de `POST /auth/reset-password`: el email del paso 1, el código y la contraseña nueva. */
export const resetPasswordSchema = z.object({ email: emailField, code: codeField, password: passwordField });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

/**
 * Formulario del paso 2 de Recuperar contraseña: el código, la contraseña nueva y "Repetí la
 * contraseña" (que solo existe en el cliente). El email viene del paso 1.
 */
export const resetPasswordFormSchema = resetPasswordSchema
  .omit({ email: true })
  .extend({ passwordConfirm: z.string() })
  .refine((v) => v.password === v.passwordConfirm, {
    ...issue<ResetPasswordIssue>("passwordMismatch"),
    path: ["passwordConfirm"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;

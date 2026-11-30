import type { ResetPasswordIssue } from "@cloud-grupo-22/shared";
import { LOGIN_MESSAGES } from "./login";
import { REGISTER_MESSAGES } from "./register";
import { VERIFY_EMAIL_MESSAGES, type VerifyCodeIssue } from "./verify-email";

/*
 * Textos de los errores de validación de Recuperar contraseña (HU-02). Los esquemas viven en
 * @cloud-grupo-22/shared y devuelven claves; acá está el texto de cada una. Reutilizan los de
 * Crear cuenta (contraseña) y los del paso 2 del registro (código) para que digan lo mismo.
 * Los marcados "PENDIENTE" no están en el diseño (ver TASK-008).
 */

/** Paso 1: el email, que acepta cualquier dominio. */
export const FORGOT_PASSWORD_MESSAGES = {
  // PENDIENTE de diseño
  emailRequired: LOGIN_MESSAGES.emailRequired,
  // PENDIENTE de diseño
  emailInvalid: LOGIN_MESSAGES.emailInvalid,
} as const;

export type ForgotPasswordIssue = keyof typeof FORGOT_PASSWORD_MESSAGES;

/** Paso 2: el código y la contraseña nueva. `codeInvalid` es AUTH_OTP_INVALID de la API. */
export const RESET_PASSWORD_MESSAGES = {
  ...VERIFY_EMAIL_MESSAGES,
  passwordRequired: REGISTER_MESSAGES.passwordRequired,
  passwordTooShort: REGISTER_MESSAGES.passwordTooShort,
  passwordMismatch: REGISTER_MESSAGES.passwordMismatch,
} as const satisfies Record<ResetPasswordIssue | VerifyCodeIssue, string>;

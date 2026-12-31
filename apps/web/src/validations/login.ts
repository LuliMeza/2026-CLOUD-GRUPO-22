import { STUDENT_EMAIL_DOMAIN, type LoginIssue } from "@cloud-grupo-22/shared";

/*
 * Textos de los errores de validación del login. El esquema vive en
 * @cloud-grupo-22/shared (lo usa también el back) y devuelve claves (LoginIssue);
 * acá está el texto de cada una. `satisfies Record<LoginIssue, …>` hace que una clave
 * nueva en el esquema sin texto acá no compile.
 */
export const LOGIN_MESSAGES = {
  emailRequired: "Ingresá tu email.",
  emailIncompleteStudent: `El email parece incompleto. Revisá que termine en @${STUDENT_EMAIL_DOMAIN}.`,
  // Con formato inválido y sin ser de alumno: el mismo texto que en Nuevo usuario.
  emailInvalid: "Revisá el email: tiene que tener la forma nombre@dominio.",
  passwordRequired: "Ingresá tu contraseña.",
} as const satisfies Record<LoginIssue, string>;

/** Versión corta (mobile) de los textos que la tienen en el diseño. */
export const LOGIN_MESSAGES_SHORT: Partial<Record<LoginIssue, string>> = {
  emailIncompleteStudent: `El email parece incompleto. Tiene que terminar en @${STUDENT_EMAIL_DOMAIN}.`,};

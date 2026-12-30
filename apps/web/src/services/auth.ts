import {
  forgotPasswordEndpoint,
  loginEndpoint,
  logoutEndpoint,
  meEndpoint,
  registerEndpoint,
  resendCodeEndpoint,
  resetPasswordEndpoint,
  verifyEmailEndpoint,
  type ForgotPasswordValues,
  type LoginValues,
  type RegisterValues,
  type ResendCodeValues,
  type ResetPasswordValues,
  type VerifyEmailValues,
} from "@cloud-grupo-22/shared";
import { callEndpoint } from "./api";

/*
 * Servicios de autenticación: cada uno es el contrato de @cloud-grupo-22/shared llamado
 * por el cliente único. Qué puede devolver cada uno: docs/api/catalogo-de-errores.md.
 */

export const login = (values: LoginValues) => callEndpoint(loginEndpoint, values);

export const register = (values: RegisterValues) =>
  // El formulario trae además "Repetí la contraseña", que no viaja al back.
  callEndpoint(registerEndpoint, { email: values.email, password: values.password });

export const verifyEmail = (values: VerifyEmailValues) => callEndpoint(verifyEmailEndpoint, values);

export const resendCode = (values: ResendCodeValues) => callEndpoint(resendCodeEndpoint, values);

export const forgotPassword = (values: ForgotPasswordValues) => callEndpoint(forgotPasswordEndpoint, values);

export const resetPassword = (values: ResetPasswordValues) => callEndpoint(resetPasswordEndpoint, values);

/** El usuario de la sesión. Sin sesión no vuelve: el cliente HTTP lleva al login. */
export const getCurrentUser = () => callEndpoint(meEndpoint, {});

export const logout = () => callEndpoint(logoutEndpoint, {});

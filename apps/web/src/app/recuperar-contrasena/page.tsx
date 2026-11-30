import type { Metadata } from "next";
import { forgotPasswordSchema } from "@cloud-grupo-22/shared";
import { REGISTER_EMAIL_PARAM, REGISTER_STEP_PARAM } from "../_auth/routes";
import { RecoverFlow } from "./RecoverFlow";

export const metadata: Metadata = {
  title: "Recuperá tu contraseña · Aula Clara UTN",
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/**
 * Recuperar contraseña (HU-02): paso 1 (pedir el código) y paso 2 (el código y la contraseña
 * nueva) en la misma página, como Crear cuenta. `?paso=2&email=…` abre directo el paso 2; sin un
 * email válido, abre el paso 1.
 */
export default async function RecoverPasswordPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const email = first(params[REGISTER_EMAIL_PARAM]) ?? "";
  const emailOk = forgotPasswordSchema.shape.email.safeParse(email).success;
  const step2 = first(params[REGISTER_STEP_PARAM]) === "2" && emailOk;

  return <RecoverFlow initialStep={step2 ? 2 : 1} initialEmail={emailOk ? email : ""} />;
}

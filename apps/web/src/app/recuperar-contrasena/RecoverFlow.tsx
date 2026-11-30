"use client";

import { useEffect, useState } from "react";
import { StepIndicator } from "@/components";
import { OTP_LENGTH } from "@cloud-grupo-22/shared";
import { AuthAltAction } from "../_auth/AuthAltAction";
import { AuthFooter, AuthHeader, AuthShell } from "../_auth/AuthShell";
import { FORGOT_PASSWORD_HREF, LOGIN_HREF, resetPasswordHref } from "../_auth/routes";
import { RecoverRequestForm } from "./RecoverRequestForm";
import { ResetPasswordStep } from "./ResetPasswordStep";

const TITLES = {
  1: "Recuperá tu contraseña · Aula Clara UTN",
  2: "Elegí tu contraseña nueva · Aula Clara UTN",
} as const;

type Step = keyof typeof TITLES;

interface RecoverFlowProps {
  /** Paso con el que abre la página (2 si viene de /recuperar-contrasena?paso=2&email=…). */
  initialStep: Step;
  /** Email del paso 2 cuando se abre directo en ese paso. */
  initialEmail?: string;
}

/**
 * Recuperar contraseña (HU-02) en dos pasos dentro de la misma página, igual que Crear cuenta:
 * 1) el email, al que se manda un código; 2) el código y la contraseña nueva. Al pasar al paso 2
 * la tarjeta va al centro en desktop y la ilustración queda de fondo, borrosa. La URL refleja el
 * paso para que recargar no lo pierda.
 */
export function RecoverFlow({ initialStep, initialEmail = "" }: RecoverFlowProps) {
  const [step, setStep] = useState<Step>(initialStep);
  const [email, setEmail] = useState(initialEmail);
  // Segundos hasta poder pedir otro código, si el back los mandó al pedir el primero.
  const [resendAfter, setResendAfter] = useState<number | undefined>(undefined);
  // Si ya hubo un cambio de paso en esta página: el foco va al título nuevo.
  const [moved, setMoved] = useState(false);

  function goTo(next: Step, nextEmail = email, wait?: number) {
    setStep(next);
    setEmail(nextEmail);
    setResendAfter(wait);
    setMoved(true);
    // replaceState: el paso queda en la URL sin sumar una entrada al historial ni recargar.
    window.history.replaceState(null, "", next === 2 ? resetPasswordHref(nextEmail) : FORGOT_PASSWORD_HREF);
  }

  useEffect(() => {
    document.title = TITLES[step];
  }, [step]);

  return (
    <AuthShell contentKey={`paso-${step}`} centered={step === 2} glass="strong" mobileHeader>
      {step === 1 ? (
        <>
          <AuthHeader
            eyebrow={<StepIndicator current={1} total={2} />}
            title="Recuperá tu contraseña"
            subtitle={`Ingresá tu email y te mandamos un código de ${OTP_LENGTH} dígitos para elegir una contraseña nueva.`}
            focusOnMount={moved}
          />
          <RecoverRequestForm defaultEmail={email} onRequested={(requested, wait) => goTo(2, requested, wait)} />
          <AuthFooter>
            <AuthAltAction ariaLabel="Ingresar" question="¿Te acordaste?" href={LOGIN_HREF} label="Ingresar" />
          </AuthFooter>
        </>
      ) : (
        <ResetPasswordStep email={email} focusTitle={moved} resendAfterSeconds={resendAfter} onBack={() => goTo(1)} />
      )}
    </AuthShell>
  );
}

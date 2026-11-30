"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, TextField } from "@/components";
import { forgotPassword } from "@/services/auth";
import { applyFieldErrors } from "@/services/form-errors";
import { forgotPasswordSchema, type ForgotPasswordValues, type Problem } from "@cloud-grupo-22/shared";
import { FORGOT_PASSWORD_MESSAGES, type ForgotPasswordIssue } from "@/validations/recover";
import { ApiErrorAlert } from "@/messages/ApiErrorAlert";

function fieldError(message: string | undefined): ReactNode {
  if (!message) return undefined;
  return FORGOT_PASSWORD_MESSAGES[message as ForgotPasswordIssue] ?? message;
}

/** Último error de la API a mostrar como aviso (los de un campo van en el campo). */
type ForgotErrorCode = Exclude<Awaited<ReturnType<typeof forgotPassword>>, { ok: true }>["code"];
type Outcome = { code: ForgotErrorCode; problem: Problem | null } | null;

const FORGOT_FIELDS = ["email"] as const;

interface RecoverRequestFormProps {
  /** Email con el que arranca el campo (ej. al volver del paso 2). */
  defaultEmail?: string;
  /** El pedido salió bien: sigue el paso 2, con la espera para otro código si el back la mandó. */
  onRequested: (email: string, retryAfterSeconds?: number) => void;
}

/**
 * Paso 1 de 2 de Recuperar contraseña (HU-02): el email, de cualquier dominio. El back responde
 * igual exista o no la cuenta (no se revela quién está registrado), así que acá siempre se
 * pasa al paso 2 si el pedido salió bien.
 */
export function RecoverRequestForm({ defaultEmail = "", onRequested }: RecoverRequestFormProps) {
  const [outcome, setOutcome] = useState<Outcome>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: defaultEmail },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  // Al llegar un aviso, el foco va a él (queda a la vista aunque la página tenga scroll).
  useEffect(() => {
    if (outcome) alertRef.current?.focus();
  }, [outcome]);

  // Error de campo que mandó el back: foco cuando el fieldset ya se habilitó.
  useEffect(() => {
    if (!isSubmitting && errors.email?.type === "server") setFocus("email");
  }, [isSubmitting, errors.email, setFocus]);

  async function onSubmit(values: ForgotPasswordValues) {
    setOutcome(null);
    const result = await forgotPassword(values);

    if (result.ok) {
      onRequested(values.email, result.data.retryAfterSeconds);
      return;
    }
    if (result.code === "VALIDATION_FAILED" && applyFieldErrors(result.problem, FORGOT_FIELDS, setError)) return;
    setOutcome({ code: result.code, problem: result.problem });
  }

  return (
    <>
      {outcome ? (
        <ApiErrorAlert
          code={outcome.code}
          // Sin artboard propio: sigue el patrón de Crear cuenta (decisión de TASK-008) — errores del pedido.
          title={outcome.code === "AUTH_OTP_RESEND_TOO_SOON" ? undefined : "No pudimos mandar el código"}
          context={{ retryAfterSeconds: outcome.problem?.retryAfterSeconds }}
          alertRef={alertRef}
        />
      ) : null}

      <form className="auth__form" onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isSubmitting}>
        <fieldset className="auth__fieldset" disabled={isSubmitting}>
          <TextField
            id="recover-email"
            label="Email"
            type="email"
            inputMode="email"
            placeholder="Tu email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            error={fieldError(errors.email?.message)}
            helper="Si tiene una cuenta, te mandamos el código a este email."
            {...register("email")}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="auth__submit"
            loading={isSubmitting}
            // Sin artboard propio: sigue el patrón de Crear cuenta (decisión de TASK-008) — el estado de carga.
            loadingLabel="Mandando código…"
          >
            Enviar código
          </Button>
        </fieldset>
      </form>
    </>
  );
}

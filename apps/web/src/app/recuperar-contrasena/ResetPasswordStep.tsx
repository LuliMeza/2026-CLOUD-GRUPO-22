"use client";

import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, ClockIcon, PasswordField, ResponsiveText, StepIndicator, TextField } from "@/components";
import { forgotPassword, resetPassword } from "@/services/auth";
import { applyFieldErrors } from "@/services/form-errors";
import {
  OTP_LENGTH,
  PASSWORD_MIN_LENGTH,
  resetPasswordFormSchema,
  type Problem,
  type ResetPasswordFormValues,
} from "@cloud-grupo-22/shared";
import { RESET_PASSWORD_MESSAGES } from "@/validations/recover";
import type { VerifyCodeIssue } from "@/validations/verify-email";
import type { ResetPasswordIssue } from "@cloud-grupo-22/shared";
import { ApiErrorAlert } from "@/messages/ApiErrorAlert";
import { formatWait } from "@/messages/api-errors";
import { AuthAltAction } from "../_auth/AuthAltAction";
import { AuthFooter, AuthHeader } from "../_auth/AuthShell";
import { LOGIN_PASSWORD_CHANGED_HREF } from "../_auth/routes";
import { useCountdown } from "../registro/useCountdown";
import "../registro/registro.css";

const RESET_FIELDS = ["code", "password", "passwordConfirm"] as const;

const PASSWORD_ID = "reset-password";
const CONFIRM_ID = "reset-password-confirm";

type ResetErrorCode = Exclude<Awaited<ReturnType<typeof resetPassword>>, { ok: true }>["code"];
type ResendErrorCode = Exclude<Awaited<ReturnType<typeof forgotPassword>>, { ok: true }>["code"];

/** Lo que se muestra como aviso arriba del formulario (uno a la vez). */
type Notice =
  | { kind: "resent" }
  | { kind: "reset-error"; code: ResetErrorCode; problem: Problem | null }
  | { kind: "resend-error"; code: ResendErrorCode; problem: Problem | null }
  | null;

/** Por qué el código no se puede usar: venció (hay que pedir otro) o hubo demasiados intentos. */
type Blocked = "expired" | "locked" | null;

function fieldError(message: string | undefined): ReactNode {
  if (!message) return undefined;
  return RESET_PASSWORD_MESSAGES[message as ResetPasswordIssue | VerifyCodeIssue] ?? message;
}

const secondsFromNow = (seconds: number | undefined) => (seconds ? Date.now() + seconds * 1000 : null);

interface ResetPasswordStepProps {
  /** Email al que se mandó el código (el del paso 1). */
  email: string;
  /** Mover el foco al título al aparecer (cuando se llega desde el paso 1). */
  focusTitle?: boolean;
  /** Segundos hasta poder pedir otro código, si el back los mandó al pedir el primero. */
  resendAfterSeconds?: number;
  /** "Volver al paso 1". */
  onBack: () => void;
}

/**
 * Paso 2 de 2 de Recuperar contraseña (HU-02): el código de 6 dígitos y la contraseña nueva.
 * Al cambiarla vuelve al login con un aviso; no inicia sesión. Los estados del código siguen a
 * los del paso 2 de Crear cuenta: incorrecto (en el campo), vencido, demasiados intentos y
 * código reenviado. Es el contenido completo de la tarjeta (encabezado, formulario y pie).
 */
export function ResetPasswordStep({ email, focusTitle = false, resendAfterSeconds, onBack }: ResetPasswordStepProps) {
  const router = useRouter();
  const [notice, setNotice] = useState<Notice>(null);
  const [blocked, setBlocked] = useState<Blocked>(null);
  const [resending, setResending] = useState(false);
  const [passwordsVisible, setPasswordsVisible] = useState(false);
  // Hasta cuándo no se puede pedir otro código (lo dice el back).
  const [resendUntil, setResendUntil] = useState<number | null>(() => secondsFromNow(resendAfterSeconds));
  const resendWait = useCountdown(resendUntil);
  const alertRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    resetField,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { code: "", password: "", passwordConfirm: "" },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  // Al llegar un aviso, el foco va a él (lo anuncia el lector y queda a la vista).
  useEffect(() => {
    if (notice) alertRef.current?.focus();
  }, [notice]);

  // Error de campo que mandó el back: foco al primero cuando el fieldset ya se habilitó.
  useEffect(() => {
    if (isSubmitting) return;
    const first = RESET_FIELDS.find((f) => errors[f]?.type === "server");
    if (first) setFocus(first, { shouldSelect: first === "code" });
  }, [isSubmitting, errors, setFocus]);

  async function onSubmit({ code, password }: ResetPasswordFormValues) {
    setNotice(null);
    const result = await resetPassword({ email, code, password });

    if (result.ok) {
      router.push(LOGIN_PASSWORD_CHANGED_HREF);
      return;
    }
    switch (result.code) {
      case "AUTH_OTP_INVALID":
        setError("code", { type: "server", message: "codeInvalid" satisfies VerifyCodeIssue });
        return;
      case "AUTH_OTP_EXPIRED":
        // Ese código ya no sirve: el campo queda vacío y deshabilitado hasta pedir otro.
        resetField("code");
        setBlocked("expired");
        break;
      case "AUTH_OTP_TOO_MANY_ATTEMPTS":
        resetField("code");
        setBlocked("locked");
        setResendUntil(secondsFromNow(result.problem?.retryAfterSeconds));
        break;
      case "VALIDATION_FAILED":
        if (applyFieldErrors(result.problem, RESET_FIELDS, setError)) return;
        break;
    }
    setNotice({ kind: "reset-error", code: result.code, problem: result.problem });
  }

  async function onResend() {
    setResending(true);
    const result = await forgotPassword({ email });
    setResending(false);

    if (result.ok) {
      // El código anterior ya no sirve: se limpia el campo y se puede volver a intentar.
      setBlocked(null);
      resetField("code");
      clearErrors();
      setResendUntil(secondsFromNow(result.data.retryAfterSeconds));
      setNotice({ kind: "resent" });
      return;
    }
    if (result.code === "AUTH_OTP_RESEND_TOO_SOON") {
      // Igual que en Crear cuenta: el botón queda deshabilitado con la espera debajo, sin aviso.
      setResendUntil(secondsFromNow(result.problem?.retryAfterSeconds));
      return;
    }
    setNotice({ kind: "resend-error", code: result.code, problem: result.problem });
  }

  const busy = isSubmitting || resending;
  // Bloqueado sin espera conocida: no se puede pedir otro hasta que el back lo diga.
  const resendDisabled = busy || resendWait > 0 || (blocked === "locked" && resendUntil == null);
  const passwordType = passwordsVisible ? "text" : "password";

  return (
    <>
      <AuthHeader
        eyebrow={<StepIndicator current={2} total={2} />}
        title="Elegí tu contraseña nueva"
        subtitle={
          <ResponsiveText
            // No afirma que la cuenta exista: el pedido responde igual en los dos casos (HU-02, esc. 4).
            long={`Si ${email} tiene una cuenta, te mandamos un código de ${OTP_LENGTH} dígitos. Ingresalo y elegí una contraseña nueva.`}
            short={`Si ese email tiene una cuenta, te mandamos un código de ${OTP_LENGTH} dígitos. Ingresalo y elegí una contraseña nueva.`}
          />
        }
        focusOnMount={focusTitle}
      />

      <NoticeAlert notice={notice} alertRef={alertRef} resending={resending} onResend={onResend} />

      <form className="auth__form" onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isSubmitting}>
        <fieldset className="auth__fieldset" disabled={isSubmitting || blocked !== null}>
          <TextField
            id="reset-code"
            label="Código de verificación"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            placeholder={"0".repeat(OTP_LENGTH)}
            className="register__code"
            error={fieldError(errors.code?.message)}
            helper="Si no lo ves, revisá la carpeta de spam."
            {...register("code")}
          />

          <PasswordField
            id={PASSWORD_ID}
            label="Contraseña nueva"
            placeholder="Elegí una contraseña nueva"
            autoComplete="new-password"
            visible={passwordsVisible}
            onVisibleChange={setPasswordsVisible}
            toggleLabels={{ show: "Mostrar contraseñas", hide: "Ocultar contraseñas" }}
            controls={[CONFIRM_ID]}
            error={fieldError(errors.password?.message)}
            helper={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres.`}
            {...register("password")}
          />

          <TextField
            id={CONFIRM_ID}
            label="Repetí la contraseña"
            type={passwordType}
            placeholder="La misma contraseña"
            autoComplete="new-password"
            error={fieldError(errors.passwordConfirm?.message)}
            {...register("passwordConfirm")}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="auth__submit"
            loading={isSubmitting}
            // Sin artboard propio: sigue el patrón de Crear cuenta (decisión de TASK-008) — el estado de carga.
            loadingLabel="Cambiando contraseña…"
          >
            Cambiar contraseña
          </Button>
        </fieldset>
      </form>

      <AuthFooter>
        <AuthAltAction
          ariaLabel="Reenviar el código"
          // Con el código vencido, pedir otro es la acción del aviso: el pie no la repite.
          question={blocked === "expired" ? undefined : "¿No te llegó el código?"}
          action={
            blocked === "expired" ? undefined : (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="auth__alt-btn"
                disabled={resendDisabled}
                onClick={onResend}
              >
                Reenviar código
              </Button>
            )
          }
          note={[
            resendWait > 0 && blocked !== "locked" ? <>Podés pedir otro en {formatWait(resendWait)}.</> : null,
            <>
              ¿Te equivocaste de email?{" "}
              <button type="button" className="auth__inline-action" onClick={onBack}>
                Volver al paso 1
              </button>
            </>,
          ]}
        />
      </AuthFooter>
    </>
  );
}

interface NoticeAlertProps {
  notice: Notice;
  alertRef: Ref<HTMLDivElement>;
  resending: boolean;
  onResend: () => void;
}

function NoticeAlert({ notice, alertRef, resending, onResend }: NoticeAlertProps) {
  if (!notice) return null;

  if (notice.kind === "resent") {
    return (
      <Alert ref={alertRef} tone="accent" title="Pediste un código nuevo">
        <ResponsiveText
          long="Revisá tu email: el código anterior ya no sirve."
          short="Revisá tu email: el anterior ya no sirve."
        />
      </Alert>
    );
  }

  const context = { retryAfterSeconds: notice.problem?.retryAfterSeconds };

  if (notice.kind === "resend-error") {
    // Sin artboard propio: sigue el patrón de Crear cuenta (decisión de TASK-008) — error del servidor o sin conexión al reenviar.
    return <ApiErrorAlert code={notice.code} title="No pudimos reenviar el código" context={context} alertRef={alertRef} />;
  }

  switch (notice.code) {
    case "AUTH_OTP_EXPIRED":
      return (
        <ApiErrorAlert
          code={notice.code}
          context={context}
          alertRef={alertRef}
          icon={<ClockIcon strokeWidth={2} />}
          actions={
            <Button
              type="button"
              variant="primary"
              size="lg"
              loading={resending}
              // Sin artboard propio: sigue el patrón de Crear cuenta (decisión de TASK-008) — el estado de carga.
              loadingLabel="Mandando código…"
              onClick={onResend}
            >
              Mandarme un código nuevo
            </Button>
          }
        />
      );
    case "AUTH_OTP_TOO_MANY_ATTEMPTS":
      return <ApiErrorAlert code={notice.code} context={context} alertRef={alertRef} />;
    default:
      // Sin artboard propio: sigue el patrón de Crear cuenta (decisión de TASK-008) — error del servidor o sin conexión al cambiar la contraseña.
      return <ApiErrorAlert code={notice.code} title="No pudimos cambiar tu contraseña" context={context} alertRef={alertRef} />;
  }
}

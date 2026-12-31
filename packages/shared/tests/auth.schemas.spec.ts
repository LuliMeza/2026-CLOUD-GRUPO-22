import { describe, expect, it } from "vitest";
import {
  LOGIN_ISSUES,
  LOGIN_LOCK_SECONDS,
  LOGIN_MAX_FAILED_ATTEMPTS,
  OTP_LOCK_SECONDS,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_SECONDS,
  OTP_TTL_SECONDS,
  PASSWORD_MIN_LENGTH,
  REGISTER_ISSUES,
  RESET_PASSWORD_ISSUES,
  forgotPasswordSchema,
  loginSchema,
  registerFormSchema,
  registerSchema,
  resetPasswordFormSchema,
  resetPasswordSchema,
} from "../src/index.js";

/** Claves de error de un resultado de zod, por campo. */
function issues(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  return (result.error?.issues ?? []).map((i) => `${i.path.join(".")}:${i.message}`);
}

describe("loginSchema", () => {
  it("acepta un login válido", () => {
    expect(loginSchema.safeParse({ email: "tiago@alu.frlp.utn.edu.ar", password: "x", remember: false }).success).toBe(true);
  });

  it("acepta el email de un usuario de otro dominio, dado de alta desde dentro (TASK-016, HU-02)", () => {
    for (const email of ["jefe@frlp.utn.edu.ar", "autoridad@utn.edu.ar"]) {
      expect(loginSchema.safeParse({ email, password: "x", remember: true }).success).toBe(true);
    }
  });

  it("acepta el dominio de alumnos sin distinguir mayúsculas ni espacios", () => {
    expect(loginSchema.safeParse({ email: " Tiago@ALU.frlp.utn.edu.ar ", password: "x", remember: false }).success).toBe(true);
  });

  it("marca el email de alumno incompleto y la contraseña vacía", () => {
    const r = loginSchema.safeParse({ email: "tiago@alu.frlp", password: "", remember: false });
    expect(issues(r)).toEqual(["email:emailIncompleteStudent", "password:passwordRequired"]);
  });

  it("marca el email vacío y el mal escrito", () => {
    expect(issues(loginSchema.safeParse({ email: " ", password: "x", remember: false }))).toEqual(["email:emailRequired"]);
    expect(issues(loginSchema.safeParse({ email: "juan@gmail", password: "x", remember: false }))).toEqual(["email:emailInvalid"]);
  });

  it("solo devuelve claves declaradas en LOGIN_ISSUES", () => {
    const r = loginSchema.safeParse({ email: "", password: "", remember: false });
    for (const i of r.error?.issues ?? []) expect(LOGIN_ISSUES).toContain(i.message);
  });
});

describe("registerSchema / registerFormSchema", () => {
  const email = "tiago@alu.frlp.utn.edu.ar";
  const password = "12345678";

  it("un email vacío informa solo que es obligatorio", () => {
    expect(issues(registerSchema.safeParse({ email: "", password }))).toEqual(["email:emailRequired"]);
  });

  it("rechaza un email que no es de alumno", () => {
    expect(issues(registerSchema.safeParse({ email: "lucas@gmail.com", password }))).toEqual(["email:emailNotStudent"]);
  });

  it("el cuerpo del pedido no lleva la confirmación", () => {
    const r = registerSchema.safeParse({ email, password, passwordConfirm: "y" });
    expect(r.success && Object.keys(r.data)).toEqual(["email", "password"]);
  });

  it("el formulario exige que las contraseñas coincidan", () => {
    const r = registerFormSchema.safeParse({ email, password, passwordConfirm: "12345679" });
    expect(issues(r)).toEqual(["passwordConfirm:passwordMismatch"]);
    for (const i of r.error?.issues ?? []) expect(REGISTER_ISSUES).toContain(i.message);
  });
});

describe("política de contraseña (TASK-007)", () => {
  const email = "tiago@alu.frlp.utn.edu.ar";

  it("el largo mínimo es 8", () => {
    expect(PASSWORD_MIN_LENGTH).toBe(8);
  });

  it("acepta una contraseña de 8 caracteres, sin exigir mayúsculas, números ni símbolos", () => {
    expect(registerSchema.safeParse({ email, password: "aaaaaaaa" }).success).toBe(true);
  });

  it("rechaza una contraseña de 7 caracteres", () => {
    const r = registerSchema.safeParse({ email, password: "abc1234" });
    expect(issues(r)).toEqual(["password:passwordTooShort"]);
    for (const i of r.error?.issues ?? []) expect(REGISTER_ISSUES).toContain(i.message);
  });

  it("una contraseña vacía informa solo que es obligatoria", () => {
    expect(issues(registerSchema.safeParse({ email, password: "" }))).toEqual(["password:passwordRequired"]);
  });

  it("el formulario también marca la contraseña corta", () => {
    const r = registerFormSchema.safeParse({ email, password: "abc1234", passwordConfirm: "abc1234" });
    expect(issues(r)).toEqual(["password:passwordTooShort"]);
  });

  it("el login no exige largo: las cuentas ya creadas siguen entrando", () => {
    expect(loginSchema.safeParse({ email, password: "x", remember: false }).success).toBe(true);
  });
});

describe("recuperar contraseña (HU-02, TASK-008)", () => {
  const email = "jefe.depto@frlp.utn.edu.ar";
  const body = { email, code: "482913", password: "12345678" };

  it("escenario 1: el pedido acepta cualquier email con formato válido, de cualquier dominio", () => {
    for (const e of [email, "tiago@alu.frlp.utn.edu.ar", "autoridad@utn.edu.ar"]) {
      expect(forgotPasswordSchema.safeParse({ email: e }).success).toBe(true);
    }
  });

  it("el pedido marca el email vacío y el mal escrito", () => {
    expect(issues(forgotPasswordSchema.safeParse({ email: " " }))).toEqual(["email:emailRequired"]);
    expect(issues(forgotPasswordSchema.safeParse({ email: "juan@gmail" }))).toEqual(["email:emailInvalid"]);
  });

  it("escenario 3: acepta el código de 6 dígitos con una contraseña de 8 caracteres o más", () => {
    expect(resetPasswordSchema.safeParse(body).success).toBe(true);
  });

  it("escenario 2: rechaza un código que no tiene 6 dígitos", () => {
    expect(issues(resetPasswordSchema.safeParse({ ...body, code: "48291" }))).toEqual(["code:codeFormat"]);
    expect(issues(resetPasswordSchema.safeParse({ ...body, code: "" }))).toEqual(["code:codeRequired"]);
  });

  it("aplica la misma política de contraseña que Crear cuenta", () => {
    expect(issues(resetPasswordSchema.safeParse({ ...body, password: "abc1234" }))).toEqual(["password:passwordTooShort"]);
    expect(issues(resetPasswordSchema.safeParse({ ...body, password: "" }))).toEqual(["password:passwordRequired"]);
  });

  it("el formulario exige que las contraseñas coincidan y no lleva el email (viene del paso 1)", () => {
    const form = { code: "482913", password: "12345678", passwordConfirm: "12345679" };
    const r = resetPasswordFormSchema.safeParse(form);
    expect(issues(r)).toEqual(["passwordConfirm:passwordMismatch"]);
    for (const i of r.error?.issues ?? []) expect(RESET_PASSWORD_ISSUES).toContain(i.message);
    expect(resetPasswordFormSchema.safeParse({ ...form, passwordConfirm: "12345678" }).success).toBe(true);
  });
});

describe("bloqueo por intentos fallidos de login (TASK-007)", () => {
  it("se bloquea tras 5 intentos fallidos seguidos, por 15 minutos", () => {
    expect(LOGIN_MAX_FAILED_ATTEMPTS).toBe(5);
    expect(LOGIN_LOCK_SECONDS).toBe(15 * 60);
  });
});

describe("reglas del código por email (TASK-017)", () => {
  it("vale 15 minutos y se bloquea 10 minutos tras 5 intentos incorrectos", () => {
    expect(OTP_TTL_SECONDS).toBe(15 * 60);
    expect(OTP_MAX_ATTEMPTS).toBe(5);
    expect(OTP_LOCK_SECONDS).toBe(10 * 60);
  });

  it("se puede pedir otro a los 60 segundos", () => {
    expect(OTP_RESEND_SECONDS).toBe(60);
  });
});

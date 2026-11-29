import { describe, expect, it } from "vitest";
import {
  LOGIN_ISSUES,
  LOGIN_LOCK_SECONDS,
  LOGIN_MAX_FAILED_ATTEMPTS,
  PASSWORD_MIN_LENGTH,
  REGISTER_ISSUES,
  loginSchema,
  registerFormSchema,
  registerSchema,
} from "../src/index.js";

/** Claves de error de un resultado de zod, por campo. */
function issues(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  return (result.error?.issues ?? []).map((i) => `${i.path.join(".")}:${i.message}`);
}

describe("loginSchema", () => {
  it("acepta un login válido", () => {
    expect(loginSchema.safeParse({ email: "tiago@alu.frlp.utn.edu.ar", password: "x", remember: false }).success).toBe(true);
  });

  it("rechaza un email de otro dominio, aunque tenga formato válido (TASK-016)", () => {
    for (const email of ["docente@frlp.utn.edu.ar", "lucas@gmail.com"]) {
      expect(issues(loginSchema.safeParse({ email, password: "x", remember: true }))).toEqual(["email:emailNotStudent"]);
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

describe("bloqueo por intentos fallidos de login (TASK-007)", () => {
  it("se bloquea tras 5 intentos fallidos seguidos, por 15 minutos", () => {
    expect(LOGIN_MAX_FAILED_ATTEMPTS).toBe(5);
    expect(LOGIN_LOCK_SECONDS).toBe(15 * 60);
  });
});

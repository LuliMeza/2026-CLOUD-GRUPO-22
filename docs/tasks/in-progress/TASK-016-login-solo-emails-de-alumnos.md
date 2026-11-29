# TASK-016: El login admite solo emails de alumnos

Estado: En progreso
Fecha: 2026-11-29
Contexto de producto: HU-01 y [TASK-007](./TASK-007-definir-reglas-auth-pendientes-del-diseno.md).

## 1. Contexto y Objetivo

Hasta ahora el login aceptaba cualquier email con formato válido, porque docentes y autoridades
entraban con el email con el que los daba de alta un administrador (`@frlp.utn.edu.ar`). El equipo
decidió que el sistema, en esta pantalla, es solo para alumnos: el login sigue el mismo camino que
Crear cuenta y solo admite `@alu.frlp.utn.edu.ar`. Cualquier otro dominio tiene que darse de alta
primero desde dentro del sistema.

## 2. Alcance

- `packages/shared`: el esquema de login exige email de alumno (clave nueva `emailNotStudent`,
  la misma que Crear cuenta).
- Front: texto del error en el login y mocks.
- Quitar las referencias a docentes y autoridades de las pantallas de login y Crear cuenta, y de
  los comentarios y la documentación vigentes.

## 3. Decisiones

- **Login solo con `@alu.frlp.utn.edu.ar` (2026-11-29, decidido por el equipo en sesión):** se
  valida en el cliente y en el back con el mismo esquema, igual que Crear cuenta. Un email de otro
  dominio informa "Solo podés ingresar con tu email de alumno, el que termina en
  @alu.frlp.utn.edu.ar." Antes se aceptaba cualquier dominio y se resolvía con
  `AUTH_INVALID_CREDENTIALS`.
- **Consecuencia aceptada:** un usuario dado de alta desde dentro del sistema con otro dominio no
  puede ingresar por esta pantalla. Cómo ingresan esos usuarios queda para una tarea aparte, cuando
  se defina el alta desde dentro.
- **Las notas "¿Sos docente o autoridad?…" se quitan** del login y de Crear cuenta: ya no
  corresponden. Las tareas cerradas (`finished/`) y el CHANGELOG no se tocan: cuentan lo que pasó
  en su momento.

## 4. Exclusiones

- El alta de usuarios desde dentro del sistema y el ingreso de usuarios con otro dominio.
- El diseño en el artifact (textos de ayuda del login y de Crear cuenta, y estado del error de
  dominio en el login): va aparte.

## 5. Criterios de Aceptación

- [x] El login rechaza un email de otro dominio con el texto indicado, en el cliente y en el esquema
      compartido.
- [x] El login sigue aceptando `@alu.frlp.utn.edu.ar`.
- [x] No quedan referencias a docentes y autoridades en el código y la documentación vigentes.

## 6. Resultado

Hecho (2026-11-29): clave `emailNotStudent` en `LOGIN_ISSUES` y en `loginSchema` (`packages/shared`),
texto en `apps/web/src/validations/login.ts`, y quitadas las notas "¿Sos docente o autoridad?" del
login y de Crear cuenta. Tests de shared (30) y del api (26) y `npm run build` ok. No verificado a
mano en `npm run dev:web`.

Diseño (artifact Aula Clara UTN — Pantallas): quitadas las notas de docentes y autoridades de los 30
artboards del login y de los 18 de Crear cuenta, y dibujado el error de dominio en 6 artboards nuevos
`Login-Dominio-*` (página "Login · estados"). Ese error tiene versión corta en mobile.

Pendiente: revisión del equipo y prueba a mano.

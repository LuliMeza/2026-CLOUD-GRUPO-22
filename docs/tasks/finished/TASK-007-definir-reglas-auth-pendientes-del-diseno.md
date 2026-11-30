# TASK-007: Definir reglas de autenticación que el diseño dejó abiertas

Estado: En progreso
Fecha: 2026-10-20
Contexto de producto: HU-01 y [TASK-004](../finished/TASK-004-investigar-autenticacion-institucional.md). Las reglas de auth (respuestas y errores) pasan a los contratos de `packages/shared` ([TASK-014](./TASK-014-contratos-compartidos-y-catalogo-de-errores.md)).

## 1. Contexto y Objetivo

Las pantallas de "Crear cuenta" y de los estados del login (artifact de Design "Aula Clara UTN —
Pantallas") muestran dos datos que la definición de auth de TASK-004 todavía no fija. En el diseño quedaron como
marcadores con subrayado punteado, para no mostrar reglas inventadas:

- `[Requisitos de la contraseña · a definir con backend]` en Crear cuenta. La definición de auth dice que en
  `POST /auth/register` "se valida sintaxis de email y fortaleza de contraseña", pero no define la
  política (largo mínimo, tipos de caracteres, etc.).
- `[tiempo de espera]` en el estado "Ingreso bloqueado" del login. La definición de auth solo define el límite de
  intentos del OTP (`otp_attempts >= 5` → 429), no un bloqueo por intentos fallidos de contraseña.

El objetivo es decidir ambas reglas, escribirlas en la sección "Decisiones" de esta tarea (y en el
catálogo de errores y contratos de `packages/shared`, TASK-014) y reemplazar los marcadores del diseño
por el texto real.

## 2. Alcance

- Definir la política de contraseña (requisitos visibles para el alumno y validación en backend).
- Decidir si existe bloqueo por intentos fallidos de login; si existe: cantidad de intentos,
  duración del bloqueo, respuesta HTTP y mensaje.
- Si se decide no bloquear, quitar el estado "Ingreso bloqueado" del diseño.
- Reflejar las reglas en el catálogo de errores y los contratos de auth de `packages/shared`.
- Reemplazar los marcadores en los artboards de Crear cuenta y de Ingreso bloqueado (modo noche y claro).

## 3. Decisiones

- **Política de contraseña (2026-11-29, aprobada por el equipo en sesión):** largo mínimo de 8
  caracteres, sin reglas de composición (mayúsculas, números o símbolos). Línea de ayuda:
  "Mínimo 8 caracteres." Error de formato: "La contraseña debe tener al menos 8 caracteres."
  Por qué: NIST SP 800-63B desaconseja las reglas de composición porque empujan a contraseñas
  predecibles. La HU de registro no define esta regla; la decide el equipo.
- **Bloqueo por intentos fallidos de login (2026-11-29, aprobado por el equipo en sesión):** hay
  bloqueo. Tras 5 intentos fallidos seguidos con el mismo email, el ingreso se bloquea 15 minutos
  (900 s). Respuesta: 429 `AUTH_LOGIN_LOCKED` con `retryAfterSeconds` y el header `Retry-After`.
  Mensaje: "Demasiados intentos. Probá de nuevo en 15 minutos." Por qué: ninguna HU lo pide, pero
  un login con contraseña sin límite de intentos permite probar contraseñas sin freno, y el
  diseño ya tiene el estado "Ingreso bloqueado".
- **Orden de trabajo:** primero el front (esquema en `packages/shared` + mocks de msw + diseño);
  el back real aplica el mismo esquema después.

## 4. Exclusiones

- No implementar la validación ni el bloqueo en código: eso va en la tarea de implementación de auth.
- No cambiar el flujo de OTP ya definido.

## 5. Criterios de Aceptación

- [x] La política de contraseña está escrita en esta tarea y en el esquema de `packages/shared`, y se
      puede mostrar en una línea de ayuda.
- [x] Está decidido si hay bloqueo por intentos de login, con sus números si aplica.
- [x] No quedan marcadores `[… a definir]` de estas reglas en el diseño.

## 6. Validaciones

- [ ] Revisión del equipo (back + front) sobre las reglas y los contratos.

## 7. Resultado

Hecho (2026-11-29), front primero:

- **Diseño** (artifact Aula Clara UTN — Pantallas): "Mínimo 8 caracteres." reemplaza el marcador en los
  12 artboards de Crear cuenta; "15 minutos" reemplaza `[tiempo de espera]` en los 6 de
  `Login-Bloqueada-*`; 6 artboards nuevos `Registro-Password-*` con el error de contraseña corta.
- **`packages/shared`**: `PASSWORD_MIN_LENGTH = 8`, clave `passwordTooShort` en el esquema de
  registro (el login no exige largo, para que las cuentas existentes sigan entrando),
  `LOGIN_MAX_FAILED_ATTEMPTS = 5` y `LOGIN_LOCK_SECONDS = 900`; catálogo de errores y
  `docs/api/catalogo-de-errores.md` actualizados.
- **Front**: texto de ayuda y error de la contraseña, y la espera del bloqueo de login (usa
  `retryAfterSeconds` del back o, si falta, los 15 minutos). Los mocks de msw bloquean el login al
  5.º intento fallido seguido.
- **Verificado**: `npm test` de shared (29) y del api (26) y `npm run build` ok. **No verificado**: las
  pantallas a mano con `npm run dev:web`.

Queda fuera, a propósito: el bloqueo real por intentos en el back (tarea de implementación de auth) y
las esperas del OTP (reenvío y vigencia), que siguen "a definir" en el diseño.

Pendiente: revisión del equipo (back + front) sobre las reglas y los contratos.

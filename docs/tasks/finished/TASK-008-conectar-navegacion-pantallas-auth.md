# TASK-008: Conectar la navegación entre las pantallas de autenticación

Estado: Terminada
Fecha: 2026-11-30
Contexto de producto: HU-01 y [TASK-004](../finished/TASK-004-investigar-autenticacion-institucional.md). Las reglas de auth (respuestas y errores) pasan a los contratos de `packages/shared` ([TASK-014](./TASK-014-contratos-compartidos-y-catalogo-de-errores.md)).

## 1. Contexto y Objetivo

En el diseño ("Aula Clara UTN — Pantallas") hay acciones que apuntan a pantallas que todavía no
existen. Cada una quedó con un comentario `TODO(rutas)` en el artboard para que, al implementarlas,
se aplique la redirección. Esta tarea registra esas conexiones para que no se pierdan entre el
diseño y el código.

| Origen | Acción | Destino |
|---|---|---|
| Login · Email sin confirmar (HU-01, esc. 4) | "Ingresar el código" | Verificar email (OTP) |
| Login · Email sin confirmar | "Reenviar código" | Reenvío de OTP (`POST /auth/resend-code`) |
| Login · Ingreso bloqueado | "Restablecer contraseña" | Recuperar contraseña (HU-02) |
| Login (todos los estados) | "¿Olvidaste tu contraseña?" | Recuperar contraseña (HU-02) |
| Crear cuenta | "Crear cuenta" (submit OK) | Verificar email (OTP), paso 2 de 2 |
| Crear cuenta | "Ingresar" | Login |
| Login | "Crear cuenta" | Crear cuenta |

Las dos últimas ya están conectadas entre artboards en el diseño.

## 2. Alcance

- Diseñar las pantallas faltantes: Verificar email (OTP) y Recuperar contraseña (pedido + código y
  contraseña nueva), en 1440/768/390 y modo noche y claro.
- Conectar en el diseño los destinos de la tabla y quitar los `TODO(rutas)` resueltos.
- Al implementar en `apps/web/`: reemplazar los `TODO(rutas)` de TASK-006 y de las pantallas nuevas
  por las rutas reales.
- Definir con backend el endpoint de reenvío de OTP (se define en los contratos de TASK-014).
- Contratos y mocks de Recuperar contraseña en `packages/shared` y `apps/web/src/mocks`.

## 3. Decisiones

- **Mecanismo de recuperación (2026-11-29, equipo):** código de 6 dígitos por email, igual que
  Crear cuenta, no enlace. Por qué: Safe Links de Microsoft 365 consume los enlaces antes de que el
  usuario los abra (TASK-004). La HU-02 habla de "enlace con token": hay que ajustarla.
- **Quién puede recuperar:** cualquier usuario registrado, de cualquier dominio (HU-02; ver
  [TASK-016](../finished/TASK-016-dominio-del-email-en-el-login.md)). El pedido acepta cualquier
  email con formato válido y responde igual exista o no la cuenta, para no revelar quién está
  registrado.
- **Forma:** una sola ruta, `/recuperar-contrasena`, con dos pasos como Crear cuenta. Paso 1: el
  email. Paso 2: el código y la contraseña nueva (mínimo 8, TASK-007) con su repetición. Al
  terminar vuelve al login con un aviso de contraseña cambiada.
- **Contratos (`packages/shared`):** `POST /auth/forgot-password` (email) y
  `POST /auth/reset-password` (email, código, contraseña). Reutilizan los errores del OTP
  (`AUTH_OTP_INVALID`, `AUTH_OTP_EXPIRED`, `AUTH_OTP_TOO_MANY_ATTEMPTS`,
  `AUTH_OTP_RESEND_TOO_SOON`); la vigencia y las esperas del OTP se definen aparte, como en Crear
  cuenta.
- **Escenarios (de la HU-02, con código en vez de enlace):**
  1. Pedir recuperación: desde el login, con su email, el usuario recibe un código de 6 dígitos y
     pasa al paso 2.
  2. Código vencido o incorrecto: se rechaza y se ofrece pedir uno nuevo.
  3. Contraseña nueva con código válido: se actualiza (mínimo 8) y puede ingresar con ella.
  4. Email no registrado: la respuesta es la misma que si existiera.

## 4. Exclusiones

- No implementa la lógica de autenticación (OTP, sesiones).

## 5. Criterios de Aceptación

- [x] Todas las acciones de la tabla llevan a una pantalla existente, en el diseño y en el código.
- [x] No quedan comentarios `TODO(rutas)` sin resolver en las pantallas de auth.

## 6. Validaciones

- [x] Recorrer el flujo completo en modo Play del diseño (2026-11-30, sin hallazgos).
- [x] Recorrer el flujo en `npm run dev:web` solo con teclado (2026-11-30, a mano, sin hallazgos).

## 7. Resultado

Hecho (2026-11-29), front primero:

- **Diseño** (artifact Aula Clara UTN — Pantallas): página "Recuperar contraseña" con 12 artboards
  (paso 1 y paso 2, en 1440/768/390 y modo claro y noche); todos los enlaces que apuntaban a `#` y
  los `TODO(rutas)` de login y Crear cuenta quedaron conectados o resueltos.
- **`packages/shared`**: esquemas `forgotPasswordSchema`, `resetPasswordSchema` y
  `resetPasswordFormSchema` (misma política de contraseña que Crear cuenta), y contratos
  `POST /auth/forgot-password` y `POST /auth/reset-password`; `docs/api/catalogo-de-errores.md`
  regenerado.
- **Front**: ruta `/recuperar-contrasena` con sus dos pasos, aviso "Cambiaste tu contraseña" en el
  login al terminar, y mocks de msw para los dos endpoints. Se quitaron los `TODO(rutas)`.
- **Verificado**: `npm test` de shared (37) y del api (26) y `npm run build` ok. Lo manual se validó
  después (ver abajo).

Queda fuera, a propósito: la lógica real del back (el envío del código y el cambio de la
contraseña), el destino después de ingresar según el rol (`TODO(auth)`, no hay pantallas de cada
rol todavía).

Cierre (2026-11-30, equipo):

- **Estados de error del paso 2 y de carga:** no llevan artboard propio; usan el mismo patrón que el
  paso 2 de Crear cuenta (`Registro-Paso2-*`). Así quedó anotado en el código.
- **Aviso "Cambiaste tu contraseña":** dibujado en el diseño (`Login-ContrasenaCambiada-*`, página
  "Login · estados", 3 tamaños en claro y noche).
- **Texto neutro:** el paso 2 y la ayuda del paso 1 no afirman que el email tenga cuenta ("Si ese
  email tiene una cuenta, te mandamos un código…"), en el código y en el diseño (HU-02, esc. 4).

Validado (2026-11-30): recorrido en Play del diseño y en `npm run dev:web` solo con teclado, sin
hallazgos. La HU-02 se actualizó en Trello al código de 6 dígitos.

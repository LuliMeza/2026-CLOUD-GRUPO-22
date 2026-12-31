# TASK-017: Definir la vigencia del código OTP, los intentos y la espera de reenvío

Estado: En curso
Fecha: 2026-12-30
Contexto de producto: HU-01 (confirmar el email) y HU-02 (recuperar contraseña). Tarjeta de Trello:
"Definir vigencia del código OTP, intentos y espera de reenvío" (https://trello.com/c/lJv5MveF).

## 1. Contexto y Objetivo

Crear cuenta y Recuperar contraseña usan el mismo código de 6 dígitos por email. El front y los
contratos ya manejan los cuatro casos (código incorrecto, vencido, demasiados intentos y reenvío
demasiado pronto), pero los valores quedaron fuera de [TASK-007](../finished/TASK-007-definir-reglas-auth-pendientes-del-diseno.md)
y siguen "a definir": el diseño muestra `[tiempo de vigencia]` y `[tiempo de espera]`, y el
catálogo de errores dice "pendiente de definir".

Los mocks de desarrollo usan valores provisorios, no decisiones: 5 intentos, 10 minutos de bloqueo
del código y 60 s entre reenvíos.

## 2. Alcance

- Decidir la vigencia del código, los intentos permitidos, el bloqueo y la espera entre reenvíos,
  para el registro y la recuperación (iguales o distintos, con su porqué).
- Llevar los valores a constantes de `packages/shared`, al catálogo de errores (regenerar
  `docs/api/catalogo-de-errores.md`), a los textos del front y al diseño.
- Resolver el `TODO(TASK-017)` de `apps/web/src/app/registro/VerifyEmailStep.tsx`.
- Cerrar la pregunta abierta en HU-01 y HU-02.

## 3. Decisiones

**Valores (2026-12-30, aprobados por Tiago):** los mismos para Crear cuenta y Recuperar contraseña,
porque es el mismo código, con el mismo riesgo, y así hay una sola regla para explicar y probar.

| Regla | Valor | Por qué |
|---|---|---|
| Vigencia | 15 minutos | Es la del plan de trabajo. Da margen si el email tarda en llegar. |
| Intentos | 5 | Es la del plan y la misma cantidad que el login (TASK-007). Con 6 dígitos, acertar en 5 intentos tiene una probabilidad de 5 en un millón. |
| Bloqueo | 10 minutos | Frena a quien prueba códigos en serie. Mientras dura no se puede usar el código ni pedir otro: si se pudiera, pedir uno nuevo reiniciaría los intentos. |
| Espera entre envíos | 60 segundos | Evita mandar emails de más y alcanza para que llegue el anterior. |

- Las esperas viajan en `retryAfterSeconds`. Si faltan, el front usa estas reglas, igual que con el
  bloqueo del login.
- Un código nuevo invalida el anterior, como ya decía el contrato.

## 4. Exclusiones

- No implementa el envío real de correos ni la lógica del back.

## 5. Criterios de Aceptación

- [x] Valores decididos y justificados en "Decisiones".
- [x] Constantes y catálogo de errores sin "pendiente de definir".
- [x] Front sin los marcadores `[tiempo de vigencia]` y `[tiempo de espera]`.
- [ ] Diseño sin esos marcadores.
- [ ] HU-01 y HU-02 actualizadas en Trello.

## 6. Resultado

Parcial (2026-12-30):

- **`packages/shared`**: `OTP_TTL_SECONDS`, `OTP_MAX_ATTEMPTS`, `OTP_LOCK_SECONDS` y
  `OTP_RESEND_SECONDS`; catálogo de errores y `docs/api/catalogo-de-errores.md` actualizados.
- **Front**: los avisos de código vencido y de demasiados intentos muestran los valores reales. Si el
  bloqueo llega sin espera, "Reenviar código" se habilita a los 10 minutos; antes quedaba
  deshabilitado sin fin. Los mocks usan las constantes.
- **Verificado**: tests de shared (39) y del api (26), build del front, y las dos pantallas en
  Chromium con mocks: vencido, 5 intentos, bloqueo sin espera, reenvío y reenvío demasiado pronto.

Falta: reemplazar los marcadores en el diseño, actualizar HU-01 y HU-02 en Trello, y la validación
manual. La línea de `CHANGELOG.md` va al cerrar la tarea. El back aplica estas reglas en la tarea de
implementación de auth.

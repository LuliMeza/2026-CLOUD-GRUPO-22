# TASK-017: Definir la vigencia del código OTP, los intentos y la espera de reenvío

Estado: Pendiente
Fecha: 2026-11-30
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

Pendiente.

## 4. Exclusiones

- No implementa el envío real de correos ni la lógica del back.

## 5. Criterios de Aceptación

- [ ] Valores decididos y justificados en "Decisiones".
- [ ] Constantes y catálogo de errores sin "pendiente de definir".
- [ ] Front y diseño sin los marcadores `[tiempo de vigencia]` y `[tiempo de espera]`.
- [ ] HU-01 y HU-02 actualizadas en Trello.

## 6. Resultado

Pendiente.

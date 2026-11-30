# TASK-016: Dominio del email en el login

Estado: Terminada (la primera decisión se revirtió el mismo día, ver "Decisiones")
Fecha: 2026-11-29
Contexto de producto: HU-01, HU-02 y [TASK-007](./TASK-007-definir-reglas-auth-pendientes-del-diseno.md).

## 1. Contexto y Objetivo

Decidir qué dominios de email admite el login, ahora que los jefes de departamento y las autoridades
no se registran solos: los da de alta un administrador desde dentro del sistema, con su email (de
otro dominio que `@alu.frlp.utn.edu.ar`).

## 2. Alcance

- Dominio que admite el login y Crear cuenta.
- Notas de ayuda sobre docentes y autoridades en las pantallas.

## 3. Decisiones

- **Primera decisión (2026-11-29, equipo):** el login admitía solo `@alu.frlp.utn.edu.ar`, como Crear
  cuenta. Se implementó la clave `emailNotStudent` en el login y se dibujó su error.
- **Revertida (2026-11-29, equipo):** la HU-02 (Recuperación de contraseña) es para cualquier
  **usuario registrado**, y un jefe o una autoridad con otro dominio tiene que poder recuperarla y
  después ingresar. Con el filtro de dominio en el login no podrían. Queda así:
  - **Crear cuenta** admite solo `@alu.frlp.utn.edu.ar` (HU-01).
  - **Login y recuperación de contraseña** aceptan cualquier email con formato válido. Si la cuenta
    existe o no lo decide el back, que responde igual en los dos casos (`AUTH_INVALID_CREDENTIALS`
    en el login; en la recuperación no se revela si el email está registrado).
- **Se mantiene:** las notas "¿Sos docente o autoridad?…" siguen quitadas del login y de Crear
  cuenta.
- **Ayuda en el login (2026-11-30, equipo):** el campo sigue siendo "Email institucional" (todos los
  usuarios tienen uno de la facultad), con placeholder "Tu email institucional" y una ayuda que
  orienta a los alumnos: "Si sos alumno, usá tu email @alu.frlp.utn.edu.ar." (en mobile, "Alumnos:
  tu email @alu.frlp.utn.edu.ar."). Mismo texto en el código y en el diseño.

## 4. Exclusiones

- El alta de usuarios desde dentro del sistema.

## 5. Criterios de Aceptación

- [x] El login acepta emails de otro dominio con formato válido.
- [x] Crear cuenta sigue admitiendo solo `@alu.frlp.utn.edu.ar`.
- [x] Los artboards `Login-Dominio-*` del primer intento se sacaron del diseño.

## 6. Resultado

Primer intento y reversión hechos el mismo día. El esquema compartido, los textos del front y los
mocks quedaron como antes del intento, salvo la limpieza de las notas. Tests de shared y del api, y
`npm run build`, ok.

La ayuda del login para los alumnos se agregó el 2026-11-30 (ver "Decisiones").

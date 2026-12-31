# TASK-024: Ingresar y registrarse de verdad

Estado: Pendiente
Fecha: 2026-12-31
Depende de: TASK-023.

Contexto de producto: HU-01 y HU-02; tareas T1 y T2 del plan de trabajo del TP.

## 1. Contexto y Objetivo

Las pantallas de auth funcionan con la API simulada. El objetivo es que registro, ingreso, recuperación de
contraseña y cierre de sesión sean reales.

## 2. Alcance

- Registro de alumnos con confirmación del email.
- Ingreso, cierre de sesión y sesión vencida.
- Recuperar la contraseña.
- Que exista un primer administrador.

## 3. Decisiones

Tomadas por Tiago el 2026-12-31:

- **Neon Auth guarda las credenciales y la sesión.** La base propia dice quién usa el sistema y con qué rol. La
  referencia es [fabrikam-challenge](https://github.com/Tiaguito-dev/fabrikam-challenge).
- **Los alumnos se registran solos**, con email `@alu.frlp.utn.edu.ar` (TASK-016).
- **Las reglas del código y del ingreso se adaptan a Neon Auth.** Se parte de las de TASK-017 y TASK-007. La que
  Neon Auth no permita configurar toma el valor de Neon.

### A definir

- Qué valor queda para cada regla. La documentación de Neon dice que el
  [código](https://neon.com/docs/auth/guides/email-verification) vence a los 5 minutos; la nuestra dice 15.
- Quién manda los emails en producción: el correo de Neon Auth es
  [solo para desarrollo](https://neon.com/docs/auth/production-checklist).
- Qué ve una persona con la cuenta desactivada: no está en el diseño ni en el catálogo de errores.

## 4. Exclusiones

- Permisos e inicio de cada rol: TASK-025.
- Alta de jefes y administradores: TASK-027.

## 5. Criterios de Aceptación

- [ ] Un alumno nuevo se registra, confirma el email e ingresa.
- [ ] Con otro dominio no se puede crear una cuenta de alumno.
- [ ] Se puede cambiar una contraseña olvidada, sin revelar si el email tiene cuenta.
- [ ] Una cuenta desactivada no puede ingresar.
- [ ] Cerrar sesión impide volver a entrar sin ingresar de nuevo.
- [ ] La app, los contratos y los textos dicen las mismas reglas que se aplican.
- [ ] Funciona en el sitio desplegado, también en Safari.

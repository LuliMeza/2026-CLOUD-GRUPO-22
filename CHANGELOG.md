# Historial de Cambios

## [Sin publicar]

### Agregado

- Monorepo npm con Node.js 22.22.3 y TypeScript 6.
- Backend NestJS con Prisma ORM, PostgreSQL, endpoint de salud y prueba automatizada.
- Frontend Next.js con App Router y pantalla inicial.
- PostgreSQL local mediante Docker Compose con volumen y healthcheck.
- Flujo SDD, tareas documentadas y reglas operativas en `AGENTS.md`.
- Pantalla de login (`/login`) con sus estados: validación, ingresando, credenciales incorrectas,
  email sin confirmar e ingreso bloqueado; el campo pasa a ser el email institucional
  (TASK-006, TASK-011, TASK-012).
- Crear cuenta en dos pasos en `/registro`: alta con email de alumno y confirmación del email con
  el código de 6 dígitos, con sus seis estados y la animación del paso 2 con Motion (TASK-013).
- Paquete `packages/shared` con los esquemas de zod, el catálogo de errores, el formato Problem
  Details (RFC 9457) y los contratos de los endpoints de auth, usado por el front y el back; tabla
  generada en `docs/api/catalogo-de-errores.md` (TASK-014).
- Front: cliente HTTP único sobre los contratos, textos de error tipados por código y mocks de la
  API con msw para desarrollo (TASK-014).
- Back: errores con `AppError` y respuesta Problem Details, y validación del cuerpo y la respuesta
  según el contrato con `@ContractRoute` (TASK-014).
- Recuperar contraseña en dos pasos en `/recuperar-contrasena` (email, y código de 6 dígitos con
  contraseña nueva), con sus contratos, mocks y el aviso al volver al login (TASK-008).
- Política de contraseña (mínimo 8, sin reglas de composición) y bloqueo del login tras 5 intentos
  fallidos por 15 minutos (TASK-007). El login acepta cualquier dominio; Crear cuenta solo
  `@alu.frlp.utn.edu.ar` (TASK-016).
- Design System: `Alert`, `Spinner`, `StepIndicator`, `PendingText`, `ResponsiveText`, estado de
  error de los campos e íconos sobre lucide-react (TASK-012, TASK-013).
- `npm run setup` y `npm run dev` para preparar y levantar el entorno local con un comando, y guía en el
  README (TASK-021).
- Reglas del código por email: vale 15 minutos, 5 intentos, 10 minutos de bloqueo y 60 segundos entre envíos
  (TASK-017).
- Esquema de la base con todos los modelos y su migración inicial (TASK-018).
- Layouts de administrador, alumno y jefe, componentes compartidos y rutas por rol en el front (TASK-019).
- Materias del administrador: contratos y pantallas con la API simulada (TASK-020).

### Cambiado

- Las decisiones se registran en la tarea, en `CONTRIBUTING.md` (reglas) y en este archivo; se
  retiraron los documentos TDD (TASK-014).
- Monorepo reestructurado en `apps/api`, `apps/web` y `packages/shared`; los paquetes pasan a
  `@cloud-grupo-22/api` y `@cloud-grupo-22/web` y los scripts de la raíz a `dev:api` y `dev:web`
  (TASK-015).
- Login: el campo de email orienta a los alumnos ("Si sos alumno, usá tu email
  @alu.frlp.utn.edu.ar."), porque el login acepta cualquier dominio (TASK-016).
- Recuperar contraseña: los textos no afirman que el email tenga cuenta (HU-02, escenario 4), y el
  aviso "Cambiaste tu contraseña" quedó dibujado en el diseño (TASK-008).
- Diseño de las pantallas de auth: el hover de los enlaces pasa a los valores que usa el código
  (derivados de `primary` y `ink`), sin colores sueltos fuera de tokens (TASK-010).
- Rebranding de entorno y Docker local a Grupo 22: base de datos local `cloud_grupo_22` y neutralización de referencias residuales en documentación de arquitectura.

### Seguridad

- Prisma usa el adapter JavaScript `pg` sin motor binario nativo.
- `deepmerge-ts` se fija en 8.0.2 mediante `overrides`.

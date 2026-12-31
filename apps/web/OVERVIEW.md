# Frontend

Aplicación web escrita en TypeScript con Next.js y React. Usa App Router, Server Components por
defecto y el runtime de Node.js.

## Estructura

- `src/app/`: rutas, layouts y estados del App Router.
- `src/components/`: componentes reutilizables cuando sean necesarios.
- `src/app/_auth/`: estructura compartida de las pantallas de autenticación (`AuthShell` con
  `AuthHeader`/`AuthFooter`, `AuthAltAction`, `auth.css` y las rutas en `routes.ts`). `AuthShell`
  anima el cambio de contenido de la tarjeta (`contentKey`) y el layout centrado (`centered`)
  con Motion. El guion bajo hace que Next no la tome como ruta.
- `src/app/_shell/`: layout de administrador, alumno y jefe (`AppShell`), con la navegación, el
  encabezado y la protección por rol. Los ítems del menú de cada rol están en `nav-items.ts`.
- `src/app/(admin)`, `(alumno)` y `(jefe)`: pantallas de cada rol. Las que faltan muestran
  `PagePlaceholder`: la tarea que hace la pantalla reemplaza ese `page.tsx`. El layout ya pone el
  `<main>` y el scroll; la pantalla empieza con `PageHeader`.
- `src/styles/motion.ts`: curva y duraciones de las animaciones (Motion).
- `src/services/`: acceso a la API. `api.ts` es el **cliente único** (`callEndpoint(contrato,
  cuerpo)`): cuerpo y respuesta tipados por el contrato de `@cloud-grupo-22/shared`, errores como
  `code` del catálogo (o `NETWORK_ERROR` si no hubo respuesta). Cada módulo expone sus llamadas
  (ej. `auth.ts`); `form-errors.ts` pasa los errores por campo del back al formulario.
- `src/utils/format.ts`: textos con formato (`plural`, `formatAnio`).
- `src/hooks/`: hooks reutilizables. `useApi()` pide datos y maneja carga, error y reintento;
  `useListFilters()` guarda los filtros y la página de un listado en la URL. `useSession()` da el usuario que ingresó y `useDepartment()`,
  el departamento elegido por el jefe (`departamentoId: null` son todos los suyos).
- `src/types/`: contratos TypeScript del frontend.
- `src/validations/`: textos de los errores de validación de cada formulario (las claves y los
  esquemas están en `@cloud-grupo-22/shared`).
- `src/messages/api-errors.tsx`: **texto de cada error de la API** (tono, título, descripción
  larga y corta). Tipado contra el catálogo: un código nuevo sin texto no compila. Las pantallas
  lo muestran con `ApiErrorAlert` (en la misma carpeta) y suman sus acciones.
- `src/mocks/`: API simulada con msw, solo en desarrollo. Cada handler sale de un contrato
  (`mockEndpoint`): valida el cuerpo como el back y solo puede responder errores declarados.
  Qué email o código dispara cada caso: comentario de `handlers.ts`.
- `tests/`: pruebas de integración y end-to-end de los flujos funcionales.

## Contratos iniciales

- `/`: pantalla inicial para verificar el arranque de Next.js.
- `/login`: login con sus estados (validación, ingresando, credenciales incorrectas, email sin
  confirmar, ingreso bloqueado). Llama a `POST {NEXT_PUBLIC_API_URL}/auth/login`, que el back
  todavía no expone — ver TASK-006 y TASK-012.
- `/registro`: Crear cuenta en dos pasos en la misma página: 1) `POST /auth/register`;
  2) confirmar el email con el código (`POST /auth/verify-email`, `POST /auth/resend-code`).
  `/registro?paso=2&email=…` abre directo el paso 2 — ver TASK-013.
- `/admin/*`, `/jefe/*` y las de alumno (`/inicio`, `/materias`, `/comisiones`, `/docentes`,
  `/resumenes`, `/mis-aportes`): piden sesión con `GET /auth/me`. Sin sesión van a `/login`; con otro
  rol, al inicio de ese rol. Es una ayuda de navegación: el permiso lo controla el back — ver TASK-019.
- `/admin/materias` y `/admin/materias/[id]`: listado y detalle de materias — ver TASK-020. Es el modelo
  para los demás ABMC del administrador: se copia la carpeta y se cambia la entidad, sin CSS propio.
- `/en-construccion`: destino de lo que no tiene pantalla (ayuda, perfil, notificaciones).
- `/dev/componentes`: muestra de los componentes compartidos.
- `NEXT_PUBLIC_API_URL`: URL pública del backend.
- `NEXT_PUBLIC_API_MOCKING=enabled` (en `apps/web/.env.local`): activa los mocks de msw.

## Probar sin backend (mocks)

Con `NEXT_PUBLIC_API_MOCKING=enabled`. La lista completa está en el comentario de
`src/mocks/handlers.ts`; la parte antes de `@` sirve con cualquier dominio.

| Pantalla | Dato | Resultado |
|---|---|---|
| Login | contraseña `aulaclara` | Ingresa |
| Login | `sin-verificar@…` / `bloqueado@…` / `caido@…` | Email sin confirmar / ingreso bloqueado / error del servidor |
| Layouts | ingresar con `admin@…` / `jefe@…` / `jefe-uno@…` | Administrador / jefe con dos departamentos / jefe con uno |
| Layouts | ingresar con cualquier otro email | Alumno |
| Materias | buscar `error` / guardar con nombre `error` | Error del servidor |
| Materias | Inglés I y Ética / Química General | Se pueden eliminar / está inactiva |
| Crear cuenta | `existe@…` / `dominio@…` / `caido@…` | Email ya registrado / dominio rechazado por el back / error del servidor |
| Paso 2 (código) | `123456` | Código correcto |
| Paso 2 (código) | `000000` | Código vencido |
| Paso 2 (código) | cualquier otro | Incorrecto; al 5.º intento, bloqueado (10 min) |
| Paso 2 | email `bloqueado@…` | Bloqueado; el back no manda la espera y se usan los 10 min de la regla |
| Paso 2 | email `espera@…` + "Reenviar código" | Reenviar demasiado pronto (45 s) |

Después de ingresar hay que abrir la ruta a mano (ej. `/admin`): el login todavía no lleva al inicio
de cada rol. La sesión simulada dura hasta "Cerrar sesión".

Paso 2 directo: `/registro?paso=2&email=tiago.solis@alu.frlp.utn.edu.ar`.

## Librerías

Formularios con react-hook-form + zod, íconos con lucide-react (siempre vía
`src/components/icons.tsx`), animaciones con Motion (`motion/react`, solo en componentes de
cliente; reglas en `docs/standards/frontend-design-system.md`) y mocks con msw. Cómo y por qué:
[CONTRIBUTING.md](../CONTRIBUTING.md#estándares) y TASK-012/013 (sección "Decisiones").

## Comandos

- `npm run dev:web`: inicia Next.js en desarrollo desde la raíz.
- `npm run build --workspace=@cloud-grupo-22/web`: genera el build de producción.
- `npm run start --workspace=@cloud-grupo-22/web`: sirve el build de producción.

Todavía no existen módulos funcionales. Cada módulo debe documentar vistas, componentes,
services, hooks, permisos y validaciones.

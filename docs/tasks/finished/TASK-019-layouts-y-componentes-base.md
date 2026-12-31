# TASK-019: Front base: layouts por rol y componentes compartidos

Estado: Terminada
Fecha: 2026-12-29
Contexto de producto: tarea L2 del plan de trabajo del TP. La usan todas las pantallas de administración,
alumno y jefe.

## 1. Contexto y Objetivo

El front solo tiene las pantallas de autenticación. El objetivo es dejar los tres layouts y los
componentes comunes, para que cada integrante arme sus pantallas sin rehacer la estructura.

Diseño: artifact "Aula Clara UTN — Pantallas" (`Layout-Admin-*`, `Componentes-Layout-Noche`,
`Alumno-Inicio`, `Jefe-Panel`, `Materias-Listado`, `Materias-Nueva`, `Usuarios-Listado-*`).

## 2. Alcance

- Layouts de administrador, alumno y jefe (este con selector de departamento), en desktop, tablet y
  mobile, con sus páginas vacías.
- Componentes: `Table`, `FilterBar`, `SearchField`, `Select`, `Pagination`, `Modal`, `ScrollArea`,
  `EmptyState`, `Loading`, `PageHeader`, `Menu`, `IconButton`, `Chip`, y las variantes de peligro de
  `Button`. `CampoFormulario` del plan ya existe: es `TextField`.
- Sesión en el front: `GET /auth/me`, `POST /auth/logout`, redirección al login con la sesión vencida
  y protección de rutas por rol.
- Página de muestra en `/dev/componentes`.

Áreas sensibles que toca, autorizadas por Lucía el 2026-12-29: rutas y layouts, componentes globales,
estilos base, y los contratos y mocks de auth.

## 3. Decisiones

- **Día y noche, no solo noche.** El plan dice solo modo oscuro, pero el diseño tiene el layout en los
  dos temas y el menú de usuario trae el cambio de tema. Los tokens ya existen.
- **La sesión es una cookie del back.** Ya lo define el contrato de auth. El plan habla de agregar un
  token en el cliente: se descarta porque JavaScript no puede (ni debe) leer una cookie httpOnly.
- **La protección por rol corre en el navegador, preguntando a `/auth/me`.** Un middleware de Next no
  serviría: la cookie es del dominio de la API y el servidor de Next no la recibe. Es solo una ayuda
  de navegación; el permiso real lo controla el back en cada endpoint.
- **`AUTH_SESSION_REQUIRED` (401) es un código propio.** El cliente redirige por ese código y no por el
  status, porque el login también responde 401 con credenciales incorrectas.
- **`/auth/me` y `/auth/logout` son una propuesta del front**, como el resto de los contratos de auth.
  `/auth/me` sale del plan (T1); el cierre de sesión no estaba, y sin él no se puede borrar la cookie.
- **`Table` es una lista de tarjetas, no un `<table>`.** Así es el diseño: cada fila repite el nombre
  del dato, y en pantallas chicas se apila. Se adapta al ancho de su contenedor, no de la ventana.
- **`Modal` usa `<dialog>` nativo**: el navegador ya resuelve foco atrapado, Escape y fondo inactivo.
- **Nombres de componentes en inglés**, como los que ya existen.
- **Una sola estructura (`AppShell`) para los tres roles**: solo cambian los ítems del menú.

## 4. Exclusiones

- Contenido de las pantallas, y el panel de notificaciones (L8): la campana lleva a "Estamos
  trabajando en esto", igual que Ayuda y Mi perfil.
- Destino del login según el rol: TASK-025. Queda lista `homeForRole()` para usarla.
- Implementación de los endpoints en el back: TASK-024.
- Solapas con contador, carga en pasos y popup con motivo: van con la primera pantalla que los use.

## 5. Criterios de Aceptación

- [x] Los tres layouts navegan entre sus páginas vacías y marcan la activa.
- Coinciden con el diseño en 1440, 768 y 390 px, en los dos temas: pasa a TASK-022.
- [x] Un alumno que entra a `/admin` vuelve a su inicio; sin sesión, se va al login.
- [x] El selector de departamento aparece solo si el jefe tiene más de uno.
- [x] Los componentes están en `/dev/componentes`.
- [x] Checklist WCAG de `docs/standards/frontend-design-system.md`: teclado y zoom al 200 %.
- [x] `npm run build` y los tests de `shared` y `api` pasan.

## 6. Resultado

Implementado. La comparación con el diseño es TASK-022.

Probado en Chromium con los mocks, en los dos temas y en 1440, 768, 720 (equivale a zoom al 200 %), 390 y
320 px: navegación, redirecciones, selector de departamento, teclado en menús y popups, cierre de sesión y
error sin API. No hay desborde horizontal, el contraste mínimo del texto es 4,78:1 y los controles miden
44 px o más. No se probó en Safari, Firefox ni con un lector de pantalla.

El token `overlay` ya está en el Design System artifact (2026-12-31).
`primary` en tema claro pasa de `#8a5a14` a `#774343`, el valor del Design System artifact (2026-12-31, decidido
por Tiago). Contraste mínimo como texto: 6,57:1.

Pendientes para otras tareas:

- **TASK-024:** implementar `GET /auth/me` y `POST /auth/logout`, y devolver `AUTH_SESSION_REQUIRED` sin sesión.
  Hasta entonces, sin mocks los layouts muestran el aviso de error con "Reintentar".
- **TASK-024:** el front (vercel.app) y la API (onrender.com) están en sitios distintos, así que la cookie de
  sesión sería de terceros y Safari la bloquea. Propuesta: servir la API desde el dominio del front con un
  rewrite de Next.
- **TASK-025:** llevar al inicio de cada rol después de ingresar, con `homeForRole()`.

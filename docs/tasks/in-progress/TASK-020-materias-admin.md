# TASK-020: Materias (administrador)

Estado: En curso (aprobada por Lucía el 2026-12-30)
Fecha: 2026-12-30
Contexto de producto: tarea L3 del plan de trabajo del TP. Es el primer ABMC: Carreras, Comisiones y
Docentes (C2, C3 y C4) copian su estructura.

## 1. Contexto y Objetivo

El administrador carga y mantiene las materias de cada carrera. El objetivo es dejar el módulo completo
(contrato, front y back) y que sirva de modelo para los demás.

Diseño: artifact "Aula Clara UTN — Pantallas" (`Materias-Listado`, `Materias-Nueva`, `Materia-Detalle`).

Depende de TASK-018 (esquema) para el back y de TASK-019 (layouts) para el front.

## 2. Alcance

- Listado con búsqueda por nombre, filtros por departamento, carrera y año, y paginación.
- Alta y edición en el mismo popup.
- Detalle con los datos de la materia.
- Baja: eliminar o desactivar, según si está en uso. Una materia inactiva se puede reactivar.

Se entrega en dos PR: primero contrato y front con la API simulada; después, back.

## 3. Endpoints

Todos piden sesión (`AUTH_SESSION_REQUIRED`). Crear, editar y eliminar son solo para el administrador
(`AUTH_FORBIDDEN`, 403, código nuevo). Las rutas van sin el prefijo `/api`, que define T1.

| Endpoint | Qué hace | Errores propios |
|---|---|---|
| `GET /materias` | Listado paginado, ordenado por nombre | — |
| `GET /materias/:id` | Detalle | `MATERIA_NOT_FOUND` (404) |
| `POST /materias` | Alta (201) | `MATERIA_NAME_TAKEN` (409) |
| `PATCH /materias/:id` | Edita solo los campos que recibe; también desactiva y reactiva | `MATERIA_NOT_FOUND`, `MATERIA_NAME_TAKEN`, `MATERIA_CARRERA_LOCKED` (409) |
| `DELETE /materias/:id` | Elimina | `MATERIA_NOT_FOUND`, `MATERIA_IN_USE` (409) |
| `GET /departamentos` | Todos, para los desplegables | — |
| `GET /carreras/opciones` | Id, nombre y `activa` de todas, para los desplegables | — |

### `GET /materias`

Parámetros, todos opcionales: `texto`, `carreraId`, `departamentoId`, `anio` (1 a 5), `page` (desde 1) y
`pageSize` (8 por defecto, 100 como máximo). La búsqueda no distingue mayúsculas.

`GET /materias?carreraId=c1&anio=2&page=1`

```json
{
  "items": [
    {
      "id": "m1",
      "nombre": "Materia 1",
      "anio": 2,
      "carrera": { "id": "c1", "nombre": "Carrera 1" },
      "departamento": { "id": "d1", "nombre": "Sistemas" },
      "activa": true,
      "cantidadCursadas": 3,
      "sePuedeEliminar": false
    }
  ],
  "total": 1,
  "page": 1,
  "pageSize": 8
}
```

### `GET /materias/:id`

Responde `{ "materia": { … } }`: lo mismo que un ítem del listado, más `cantidadExperiencias`.

### `POST /materias` y `PATCH /materias/:id`

```json
{ "nombre": "Materia 1", "carreraId": "c1", "anio": 2, "departamentoId": "d1" }
```

En el alta los cuatro son obligatorios. `PATCH` acepta cualquiera de ellos y `activa`. Los dos responden
`{ "materia": { … } }`, igual que el detalle.

Validación (`VALIDATION_FAILED`, un error por campo):

| Campo | Regla | Clave |
|---|---|---|
| `nombre` | Obligatorio, sin espacios en los extremos | `nombreRequired` |
| `nombre` | Hasta 120 caracteres | `nombreTooLong` |
| `carreraId` | Obligatorio / tiene que existir y, al elegirla, estar activa | `carreraRequired` / `carreraInvalid` |
| `anio` | Obligatorio, de 1 a 5 | `anioRequired` |
| `departamentoId` | Obligatorio / tiene que existir | `departamentoRequired` / `departamentoInvalid` |

### `DELETE /materias/:id`

Responde 200 con `{}`, porque el cliente HTTP espera siempre un JSON.

### `GET /departamentos` y `GET /carreras/opciones`

```json
{ "items": [{ "id": "d1", "nombre": "Sistemas" }] }
```

```json
{ "items": [{ "id": "c1", "nombre": "Carrera 1", "activa": true }] }
```

## 4. Decisiones

- **Una materia en uso no se elimina: se desactiva.** El diseño dice que eliminarla borra también sus
  cursadas y experiencias. Se sigue el plan, que es lo que ya aplica la base (TASK-018), para no perder lo
  que contaron los alumnos. El popup cambia: si está en uso, ofrece "Desactivar materia" y explica por qué.
- **"En uso" es tener cursadas o resúmenes**, porque la base rechaza los dos casos. El back lo informa en
  `sePuedeEliminar`, así el front no repite la regla.
- **Una materia inactiva sigue en el listado, con un chip "Inactiva" al lado del nombre.** El diseño no la
  contempla. Sin mostrarla no habría forma de reactivarla. Se reactiva desde el detalle.
- **Con cursadas, la carrera queda fija al editar** (regla del diseño). El front bloquea el campo y el back
  responde `MATERIA_CARRERA_LOCKED`.
- **El nombre no se repite dentro de una carrera**; en carreras distintas, sí. Ya es una restricción de la
  base. La base distingue mayúsculas ("Física I" y "física i" entran las dos) y la API simulada no: el back tiene
  que comparar sin distinguirlas.
- **`GET /carreras/opciones` es aparte de `GET /carreras`.** El listado de Carreras (C2) es paginado y un
  desplegable las necesita todas. También sirve para Comisiones. Lo agrega esta tarea porque va antes que C2.
- **Los contratos suman parámetros de ruta y de consulta.** Hoy solo hay endpoints con cuerpo. En un `GET`,
  el cliente manda el cuerpo del contrato como query, que es como ya lo lee el back. El id de la ruta va
  aparte: `callEndpoint(contrato, cuerpo, { id })`.
- **Los filtros y la página se guardan en la URL**, así se conservan al recargar o al volver del detalle.
- **Validación con zod y errores con Problem Details**, no `class-validator` como dice el plan: es lo que
  usa el repo desde TASK-014.
- **Lo que se repite en cada ABMC es un componente compartido (2026-12-31, autorizado por Tiago).** El
  formulario, la tarjeta de detalle, la ruta y la celda del nombre tenían estilos `materia-*`, y Carreras,
  Comisiones y Docentes los iban a duplicar. Ahora son `FormFields`, `FormRow`, `LockedField`, `DetailCard`,
  `DetailSection`, `Breadcrumb` y `NameCell`; `Table` suma `busy`. `toOptions`, `withCurrent` y `ANIO_OPTIONS`
  pasan a `utils/options.ts`. El módulo queda sin CSS propio y las pantallas se ven igual.
- **Los textos de error siguen a las pantallas del diseño (2026-12-31, decidido por Tiago).** El que el diseño
  muestra se copia; el que no, usa el patrón del caso parecido. Alcanza también a los de login, registro y
  recuperar contraseña que estaban marcados como pendientes. La lista está en la sección "Textos de error" del
  Design System artifact.
- **Los errores de carrera bloqueada y materia en uso piden actualizar la página**, porque volver a abrir el
  popup no trae datos nuevos.

## 5. Exclusiones

- Cursadas dentro del detalle, con su alta y su baja: van en L4. Hasta entonces esa sección dice "Estamos
  trabajando en esto".
- Módulo de Carreras (C2): acá solo se leen para el desplegable.
- Alta y edición de departamentos: es una lista fija, precargada por los datos de ejemplo (C1).
- Búsqueda sin distinguir tildes: pide una extensión de PostgreSQL y conviene decidirla para todos los
  listados juntos.

## 6. Restricciones

- Los endpoints de escritura no se despliegan hasta tener el control de rol de T1.
- Sin dependencias nuevas.

## 7. Criterios de Aceptación

Contrato y front:

- [x] Se puede crear, filtrar, editar, desactivar, reactivar y eliminar una materia con la API simulada.
- [x] Cada filtro vuelve a la página 1 y ✕ los limpia todos.
- [x] El popup marca el error en el campo que corresponde, también si lo devuelve el back.
- [x] Una materia en uso ofrece desactivar y no eliminar; con cursadas, la carrera no se puede cambiar.
- [x] Carga, error con reintento y listado vacío tienen su estado.
- [ ] Coincide con el diseño en 1440, 768 y 390 px, y cumple el checklist WCAG del proyecto.

Back:

- [ ] Los siete endpoints cumplen el contrato contra una base PostgreSQL.
- [ ] Hay tests de las reglas: en uso, nombre repetido y carrera bloqueada.
- [ ] Sin sesión responde 401 y con otro rol 403 en las escrituras (cuando exista T1).
- [ ] El front funciona contra el back sin la API simulada.

En las dos: `npm run build` y `npm test` pasan.

## 8. Resultado

**Contrato y front: hechos.** Falta que Lucía los compare con el diseño. El back está pendiente.

- Probado en Chromium con la API simulada: alta, edición, baja, reactivación, filtros, errores y foco, sin
  fallos. Sin desborde entre 320 y 1440 px, contraste mínimo 5,01 en los dos temas. Falta probar en Safari,
  Firefox y con lector de pantalla.
- Reutilizable en los demás ABMC: los componentes de `@/components`, `utils/options.ts`, `useApi`, `useListFilters`, `paginationQuery`, `paginated` y
  `mockEndpoint`. El módulo a copiar es `apps/web/src/app/(admin)/admin/materias/`.
- `Modal` ahora saltea los campos de solo lectura al poner el foco inicial.
- Sin definir en el diseño: un aviso de éxito al crear. Hoy el popup se cierra y el listado se actualiza,
  pero la materia nueva puede quedar en otra página.

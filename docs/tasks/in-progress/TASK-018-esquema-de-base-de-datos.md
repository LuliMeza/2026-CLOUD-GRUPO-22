# TASK-018: Esquema de base de datos y primera migración

Estado: En curso
Fecha: 2026-12-29
Contexto de producto: tarea L1 del plan de trabajo del TP. Bloquea a todas las tareas de back.

## 1. Contexto y Objetivo

`schema.prisma` no tiene modelos. El objetivo es definir todos los del sistema en una sola migración
inicial, para que cada integrante trabaje su módulo contra la misma base desde el 4 de enero.

## 2. Alcance

- Enums, modelos, relaciones, unicidad e índices en `apps/api/prisma/schema.prisma`.
- Primera migración, con restricciones `CHECK` para las reglas que Prisma no sabe expresar.
- Script `db:deploy` (`prisma migrate deploy`) para aplicar migraciones en Neon.

## 3. Decisiones

**Criterio general (2026-12-29, aprobado por Lucía):** donde el plan de trabajo y el diseño ("Aula Clara
UTN — Pantallas") no coinciden, manda el diseño, porque es lo que se va a programar. La única
excepción es el comentario general de la comisión. El detalle está en la sección 4.

- **`nombre` y `apellido` de Usuario son opcionales.** `POST /auth/register` recibe solo email y
  contraseña (`registerSchema`): si fueran obligatorios, ningún alumno podría registrarse. El alta de
  jefes y administradores sí los pide, y eso lo valida su endpoint.
- **Las credenciales las maneja Neon Auth (2026-12-31, decidido por Tiago).** Neon Auth guarda usuarios,
  contraseñas, códigos y sesiones en su esquema `neon_auth`. Se sacaron de `usuarios` la contraseña, el
  código por email, los intentos y los bloqueos, que antes estaban acá: duplicaban esos datos.
- **`usuarios` dice quién entra y con qué rol.** La fila se une con la cuenta de Neon Auth por email, y en
  el primer ingreso se guarda el `sub` del token en `authSubject`. Es el esquema de
  [fabrikam-challenge](https://github.com/Tiaguito-dev/fabrikam-challenge). El email va en minúsculas y lo
  controla un `CHECK`: con otra escritura no se encontraría la fila.
- **Motivo de moderación** (`motivoModeracion`, `mensajeModeracion`) en Experiencia y Resumen. El popup
  de ocultar exige un motivo y el autor lo ve en Mis aportes. Los motivos son texto y no enum: las
  listas difieren entre experiencias y resúmenes, y así cambiar una opción no pide migración.
- **Un resumen no publicado tiene un solo estado** (`NO_PUBLICADO`), se haya rechazado en la revisión o
  bajado después por un reporte: el diseño los muestra igual. El motivo dice por qué.
- **Reglas de negocio en la base con `CHECK`**: puntajes y años de la carrera de 1 a 5, horarios
  válidos, un resumen con link o archivo según su tipo, y un reporte que apunta a una sola cosa, la de su tipo. Se
  escriben a mano en la migración porque Prisma no las soporta en el esquema. La validación de la API
  sigue haciendo falta para dar un error entendible.
- **Borrado:** por defecto se rechaza (`Restrict`) borrar algo en uso, que es la regla del plan para
  materias, carreras, comisiones, docentes y cursadas con experiencias. Se borra en cascada solo lo
  que no existe sin su dueño: horarios y docentes de una cursada, reportes de una experiencia o un
  resumen, y notificaciones y departamentos de un usuario.
- **Horas como texto `HH:mm`.** Prisma expone `TIME` como un `Date` de 1970, con riesgo de corrimientos
  por zona horaria. El formato se controla con un `CHECK`.
- **Una cursada tiene que unir materia y comisión de la misma carrera.** Lo valida el alta de cursadas
  (L4): la base no lo controla, porque obligaría a repetir la carrera en cada cursada.
- **Unicidad:** nombre de departamento y de carrera, y nombre de materia y de comisión dentro de su
  carrera. Evita duplicados y le da a los seeds (C1) una clave para `upsert`.
- **Tablas y columnas en `snake_case`** (`@map`), modelos en español. Permite escribir SQL en Neon sin
  comillas.
- **Los roles conservan los nombres del plan** (`ALUMNO`, `JEFE_DEPARTAMENTO`, `ADMINISTRADOR`). Los
  contratos de `packages/shared` usan `alumno`, `jefe` y `admin`: la conversión va en el módulo de auth.
- **`db:deploy` para Neon, no `db:migrate`.** `migrate dev` es para desarrollo: si detecta diferencias
  propone resetear la base. `migrate deploy` solo aplica lo pendiente.

## 4. Diferencias entre el plan y el diseño

| Tema | Plan | Diseño | Queda |
|---|---|---|---|
| Estados del resumen | Se publica al subirlo | Pasa por "En revisión" y puede quedar "No publicado" | Diseño |
| Datos del resumen | Título, descripción, archivo o link | Sin descripción. Suma anónimo, año de cursada, docente, formato, tamaño y descargas | Diseño |
| Comisión | Nombre y turno | Suma carrera y año de la carrera | Diseño |
| Carrera | Solo nombre | Suma sigla opcional | Diseño |
| Roles del docente | Titular, Adjunto, JTP, Ayudante | A cargo, JTP, Ayudante | Diseño |
| Comentario general de la comisión | No existe | Un texto aparte de las materias | Plan |

El comentario general queda afuera porque necesita una tabla propia, con su moderación y sus reportes.
Se puede agregar después sin cambiar lo que ya existe.

Impacto en otras tareas del plan:

- **C1, C2 y C3:** la comisión lleva carrera y año, y la carrera lleva sigla opcional.
- **L4:** el alta de cursadas valida que materia y comisión sean de la misma carrera.
  También valida que el ciclo lectivo sea un año razonable y que los horarios de una cursada no se
  superpongan (aprobado por Tiago el 2026-12-31): la base acepta los dos casos.
- **L6 y L7:** un resumen nuevo queda en revisión y un administrador lo publica o lo rechaza con motivo.
  La API puede aceptar solo PDF y links en esta entrega: los otros tipos ya están en la base.
- **T3 y T4:** sin el campo ni la solapa de comentarios generales.

## 5. Exclusiones

- Datos de ejemplo y departamentos precargados: van en `prisma/seed.ts` (C1).
- Endpoints, servicios y contratos de cada módulo.
- Login, permisos por rol y gestión de usuarios: TASK-022.
- Tabla de resúmenes con IA (IA1, fuera del MVP).
- Perfil del alumno (carrera y año): su pantalla no está diseñada.
- Comentario general de la comisión (ver sección 4).

## 6. Criterios de Aceptación

- [x] La migración corre limpia en una base vacía.
- [x] No hay diferencias entre el esquema y la base migrada.
- [x] La base rechaza duplicados, valores fuera de rango y borrados de algo en uso.
- [x] `npm test` y `npm run build` pasan.
- [ ] La migración está aplicada en Neon.
- [ ] El PR está mergeado en `desarrollo`.

## 7. Resultado

Parcial (2026-12-29): esquema y migración escritos y probados en un PostgreSQL 16 local descartable.

- La migración se aplica en una base vacía y `prisma migrate diff` no encuentra diferencias.
- La base rechazó los 31 casos inválidos probados y las cascadas borraron solo lo esperado.
- La API compilada arranca contra esa base (`GET /health` responde ok). Tests de shared (37) y del api
  (26) ok.
- `npm run build` compila shared y api, pero falla en el front al resolver `next/font/google`. Falla
  igual en `desarrollo` sin estos cambios, en el mismo entorno. Falta ver si pasa en otra máquina.

Integración con `desarrollo` (2026-12-31): se sacó lo que maneja Neon Auth y se volvió a probar la
migración en una base vacía. La inicial se corrigió en vez de sumar otra, porque todavía no está en Neon.
Quien la haya aplicado en su base local tiene que recrearla. Por eso
cambió de nombre: con el anterior, Prisma la daba por aplicada y dejaba la base vieja sin avisar. Ahora falla y
el README dice cómo recrearla. `npm test` y `npm run build` pasan.

Falta: aplicar en Neon y mergear. La línea de `CHANGELOG.md` va al cerrar la tarea.

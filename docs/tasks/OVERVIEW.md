# Tareas del Proyecto

Esta carpeta contiene tareas autocontenidas que una persona o agente puede ejecutar sin depender
del historial de una conversación.

## Estados

- `pending/`: tarea definida y todavía no iniciada.
- `in-progress/`: tarea actualmente en ejecución.
- `finished/`: tarea terminada y validada.

## Convención

Cada archivo usa `TASK-NNN-descripcion-corta.md` y debe incluir:

- estado y fecha de última actualización;
- de qué tareas depende;
- objetivo y contexto;
- decisiones: qué se eligió, qué se descartó y por qué, cuando hay una decisión no trivial;
- alcance y exclusiones explícitas;
- restricciones operativas;
- criterios de aceptación verificables;
- validaciones requeridas;
- resultado final cuando se complete.

Una tarea pendiente dice **qué** se necesita y cómo se comprueba, no cómo hacerlo: eso lo decide quien la toma y
lo escribe en "Decisiones". Una decisión que ya tomó el equipo sí va.

Los números siguen las dependencias: una tarea depende solo de otras con un número menor. Al empezar una tarea,
su número ya no cambia.

Antes de implementar, la tarea se mueve a `in-progress/`. Cuando el desarrollador aprueba la
validación manual, se actualizan una sola vez la documentación de entrega, sus resultados y
`CHANGELOG.md`; recién entonces la tarea se mueve a `finished/` y se aplica `commit-work`.

Las tareas deben respetar el ["Gate de tarea" en `.agents/OVERVIEW.md`](../../.agents/OVERVIEW.md#gate-de-tarea-exigible),
los estándares bajo `docs/standards/` y las reglas de [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Tareas pendientes

| Tarea | Qué se necesita | Depende de |
|---|---|---|
| [009](./pending/TASK-009-alturas-y-scroll-pantallas-auth-con-avisos.md) | Definir el scroll de las pantallas de auth | — |
| [022](./pending/TASK-022-comparar-layouts-y-materias-con-el-diseno.md) | Comparar los layouts y Materias con el diseño | — |
| [023](./pending/TASK-023-aplicar-esquema-en-neon.md) | Dejar el esquema de datos en Neon | — |
| [024](./pending/TASK-024-login-con-neon-auth.md) | Ingresar y registrarse de verdad | 023 |
| [025](./pending/TASK-025-permisos-y-rutas-por-rol.md) | Que cada rol vea y haga solo lo suyo | 024 |
| [026](./pending/TASK-026-back-de-materias.md) | Materias con datos reales | 023, 025 |
| [027](./pending/TASK-027-gestion-de-usuarios.md) | Gestión de usuarios | 025 |
| [028](./pending/TASK-028-cursadas-de-una-materia.md) | Cursadas de una materia | 026, Comisiones y Docentes |
| [029](./pending/TASK-029-reglas-del-codigo-en-diseno-y-trello.md) | Llevar las reglas del código al diseño y a Trello | 024 |

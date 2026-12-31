# TASK-028: Cursadas de una materia

Estado: Pendiente
Fecha: 2026-12-31
Depende de: TASK-026, y los módulos de Comisiones y Docentes (C3 y C4 del plan, sin tarea todavía).

Contexto de producto: tarea L4 del plan de trabajo del TP.

## 1. Contexto y Objetivo

El detalle de una materia dice "Estamos trabajando en esto" donde van sus cursadas. El objetivo es que el
administrador pueda cargarlas y mantenerlas.

Diseño: artifact "Aula Clara UTN — Pantallas" (`Materia-Detalle` y el alta y edición de cursadas).

## 2. Alcance

- Listado de cursadas en el detalle de la materia.
- Alta, edición y baja, con sus horarios y docentes.

## 3. Exclusiones

- Las experiencias que cuentan los alumnos sobre una cursada.

## 4. Criterios de Aceptación

- [ ] La materia y la comisión de una cursada son de la misma carrera.
- [ ] El ciclo lectivo es un año razonable (aprobado por Tiago el 2026-12-31). El rango se define en esta tarea.
- [ ] Los horarios de una cursada no se superponen (aprobado por Tiago el 2026-12-31).
- [ ] Tiene al menos un horario completo y un docente a cargo.
- [ ] Al editar no se cambian la materia, la comisión ni el ciclo.
- [ ] Una cursada con experiencias no se puede eliminar.
- [ ] Coincide con el diseño en 1440, 768 y 390 px, en los dos temas.

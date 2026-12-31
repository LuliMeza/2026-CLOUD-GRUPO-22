# TASK-026: Materias con datos reales

Estado: Pendiente
Fecha: 2026-12-31
Depende de: TASK-023 y TASK-025. Para usarla hacen falta carreras y departamentos cargados (C1 del plan).

Contexto de producto: segunda parte de la tarea L3 del plan de trabajo del TP.

## 1. Contexto y Objetivo

Las pantallas de Materias están hechas y funcionan con la API simulada. El objetivo es que guarden y lean datos
reales. Los endpoints, sus reglas y sus errores están en
[TASK-020](../finished/TASK-020-materias-admin.md).

## 2. Alcance

- Los siete endpoints de TASK-020.

## 3. Exclusiones

- Cambios en las pantallas o en el contrato.
- Cursadas dentro del detalle: TASK-028.

## 4. Criterios de Aceptación

- [ ] Los siete endpoints cumplen el contrato contra una base PostgreSQL.
- [ ] El nombre no se repite en una carrera, tampoco cambiando mayúsculas ("Física I" y "física i"). Hoy la base
      acepta las dos.
- [ ] Una materia en uso no se puede eliminar, y con cursadas no se le puede cambiar la carrera.
- [ ] Sin sesión responde 401 y con otro rol 403 en las escrituras.
- [ ] Hay tests de esas reglas.
- [ ] Las pantallas funcionan sin la API simulada.

# TASK-023: Dejar el esquema de datos en Neon

Estado: Pendiente
Fecha: 2026-12-31
Depende de: nada. Sale de TASK-018.

## 1. Contexto y Objetivo

El esquema está en `desarrollo` y probado en bases locales. La base de Neon, que comparte el equipo, todavía no
lo tiene, según TASK-018. Sin eso no se puede probar el login ni ningún módulo en el sitio desplegado.

## 2. Alcance

- Confirmar con el equipo qué hay hoy en Neon y si se puede perder.
- Que la base de Neon tenga el esquema completo de `desarrollo`.

## 3. Exclusiones

- Datos de ejemplo y departamentos precargados (C1 del plan).

## 4. Criterios de Aceptación

- [ ] No hay diferencias entre el esquema del repo y la base de Neon.
- [ ] No se perdió ningún dato que el equipo quisiera conservar.
- [ ] La API desplegada responde conectada a esa base.

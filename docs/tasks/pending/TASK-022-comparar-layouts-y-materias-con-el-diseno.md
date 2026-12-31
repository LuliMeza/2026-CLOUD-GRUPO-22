# TASK-022: Comparar los layouts y Materias con el diseño

Estado: Pendiente
Fecha: 2026-12-31
Depende de: nada. Sale de TASK-019 y TASK-020.

## 1. Contexto y Objetivo

Los layouts por rol y las pantallas de Materias están en `desarrollo`, pero nadie los comparó con el artifact
"Aula Clara UTN — Pantallas". Carreras, Comisiones y Docentes copian Materias: una diferencia sin corregir se
repite en las tres.

## 2. Alcance

- Layouts de administrador, alumno y jefe.
- Materias: listado, alta, edición, baja y detalle.
- Qué ve el administrador cuando crea una materia y queda en otra página del listado: el diseño no lo define.

## 3. Exclusiones

- Las diferencias que ya son una decisión en TASK-019 y TASK-020, como desactivar en vez de eliminar.
- Las pantallas de auth.

## 4. Criterios de Aceptación

- [ ] Coinciden con el diseño en 1440, 768 y 390 px, en los dos temas, o la diferencia está escrita como decisión.
- [ ] Cumplen el checklist WCAG de `docs/standards/frontend-design-system.md`, con zoom al 200 % y lector de pantalla.
- [ ] Funcionan en Chrome, Firefox y Safari.
- [ ] Está definido qué se ve después de crear una materia.

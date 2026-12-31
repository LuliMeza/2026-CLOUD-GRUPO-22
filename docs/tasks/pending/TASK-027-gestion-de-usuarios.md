# TASK-027: Gestión de usuarios

Estado: Pendiente
Fecha: 2026-12-31
Depende de: TASK-025.

## 1. Contexto y Objetivo

Los alumnos se registran solos, pero jefes y administradores los carga un administrador. El objetivo es que
pueda hacerlo desde la app. Tiago la separó del login el 2026-12-31.

Diseño: artifact "Aula Clara UTN — Pantallas" (`Usuarios-Listado-*` y Nuevo usuario).

## 2. Alcance

- Listado de usuarios con búsqueda y filtros.
- Alta y edición de usuarios, con su rol y, para un jefe, sus departamentos.
- Desactivar y reactivar una cuenta.

### A definir

- Si se puede desactivar al último administrador activo.

## 3. Exclusiones

- Registro de alumnos: TASK-024.
- Perfil del alumno: no está diseñado.

## 4. Criterios de Aceptación

- [ ] Un administrador puede crear un jefe con uno o más departamentos, y esa persona puede ingresar.
- [ ] No se pueden cargar dos usuarios con el mismo email.
- [ ] Una cuenta desactivada pierde el acceso y se puede reactivar.
- [ ] Solo un administrador accede a estas pantallas y a sus datos.
- [ ] Coincide con el diseño en 1440, 768 y 390 px, en los dos temas.

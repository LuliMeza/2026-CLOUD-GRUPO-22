# TASK-025: Que cada rol vea y haga solo lo suyo

Estado: Pendiente
Fecha: 2026-12-31
Depende de: TASK-024.

Contexto de producto: tareas T1 y T2 del plan de trabajo del TP.

## 1. Contexto y Objetivo

El front ya separa las pantallas por rol, pero es solo una ayuda de navegación: la API no controla nada. El
objetivo es que alumno, jefe de departamento y administrador accedan únicamente a lo que les corresponde.

## 2. Alcance

- Definir qué puede ver y hacer cada rol. En el caso del jefe, sobre qué departamentos.
- Que la API lo haga cumplir.
- Que cada rol llegue a su inicio después de ingresar.

## 3. Exclusiones

- Cambiar el rol de una persona: TASK-027.

## 4. Criterios de Aceptación

- [ ] La tabla de permisos por rol está escrita y aprobada.
- [ ] Cada rol llega a su inicio y no puede abrir las pantallas de otro.
- [ ] La API responde 401 sin sesión y 403 sin permiso, aunque el front no lo impida.
- [ ] Un jefe no accede a los datos de un departamento que no tiene a cargo.
- [ ] Un cambio de rol o una desactivación vale sin esperar a que venza la sesión.
- [ ] Hay tests de los permisos de cada rol.

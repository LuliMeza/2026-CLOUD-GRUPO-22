# TASK-022: Login con Neon Auth, permisos y rutas por rol

Estado: Pendiente
Fecha: 2026-12-31
Contexto de producto: tareas T1 y T2 del plan de trabajo del TP.

## 1. Contexto y Objetivo

Las pantallas de auth y los layouts por rol funcionan con la API simulada. El objetivo es que el ingreso
sea real y que cada rol vea y haga solo lo que le corresponde.

Depende de que TASK-018, TASK-019 y TASK-020 estén en `desarrollo`.

## 2. Alcance

- Registro, confirmación del email, ingreso, recuperación de contraseña y cierre de sesión con Neon Auth.
- En la API: validar el token, buscar el usuario y su rol, y controlar el permiso de cada ruta.
- En el front: llevar a cada rol a su inicio después de ingresar (`homeForRole()`) y proteger sus rutas.
- Primer administrador, creado con un comando.

## 3. Decisiones

- **Neon Auth para credenciales y sesión (2026-12-31, decidido por Tiago).** La API no guarda contraseñas ni
  códigos.
- **Referencia: [fabrikam-challenge](https://github.com/Tiaguito-dev/fabrikam-challenge).** De ahí se toma:
  - El front habla con Neon Auth a través de una ruta propia (`/api/auth/*`), así la cookie es del mismo
    sitio. Resuelve el bloqueo de cookies de terceros en Safari que anotó TASK-019.
  - La API recibe un token firmado, lo verifica con las claves públicas de Neon Auth y lee el rol de
    `usuarios` en cada pedido. Un cambio de rol vale enseguida.
  - Cada ruta pide un permiso, no un rol. Qué puede cada rol está en un solo archivo.

### A definir antes de implementar

- **Alta de alumnos.** En fabrikam alguien registra antes a cada persona; acá los alumnos se registran solos.
  Propuesta: si el email verificado es `@alu.frlp.utn.edu.ar` y no tiene fila, se crea como alumno en el
  primer ingreso. Jefes y administradores tienen que estar cargados antes.
- **Reglas de TASK-007 y TASK-017** (vigencia, intentos, bloqueos y reenvío). Las aplicaría Neon Auth: falta
  ver cuáles se pueden configurar y ajustar los textos a las que no.
- **Contratos de auth de `packages/shared`.** Definir cuáles quedan: varios endpoints pasan a ser de Neon Auth.
- **Cuenta desactivada** (`activo` en falso): falta su error en el catálogo.
- **Tabla de permisos por rol.**
- **Dependencia nueva:** SDK de Neon Auth en el front y una librería para verificar el token en la API.

## 4. Exclusiones

- Gestión de usuarios (listado, alta de jefes y administradores, cambio de rol): va en otra tarea.

## 5. Criterios de Aceptación

- [ ] Un alumno nuevo se registra, confirma el email y entra a su inicio.
- [ ] Cada rol llega a su inicio y no puede abrir las rutas de otro.
- [ ] La API responde 401 sin sesión y 403 sin permiso, aunque el front no lo impida.
- [ ] Una cuenta desactivada no puede usar el sistema.
- [ ] Hay tests de la verificación del token y de los permisos.

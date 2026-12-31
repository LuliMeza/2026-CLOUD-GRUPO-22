# Catálogo de errores y contratos de la API

<!-- GENERADO desde packages/shared (catálogo y contratos). No editar a mano:
     npm run docs:api --workspace=@cloud-grupo-22/shared -->

Toda respuesta de error usa Problem Details (RFC 9457), `Content-Type: application/problem+json`:

```json
{ "type": "urn:aula-clara:error:AUTH_OTP_EXPIRED", "title": "Código vencido", "status": 410,
  "code": "AUTH_OTP_EXPIRED", "errors": [{ "field": "code", "code": "codeFormat" }], "retryAfterSeconds": 60 }
```

`errors` va solo en `VALIDATION_FAILED` (un ítem por campo, con la clave de la regla que falló) y
`retryAfterSeconds` solo en los 429 cuando se conoce la espera. El cliente decide según `code`.

## Errores

| Código | HTTP | Título | Cuándo | Endpoints |
|---|---|---|---|---|
| `VALIDATION_FAILED` | 400 | Datos inválidos | El cuerpo del pedido no cumple el esquema del contrato. `errors` trae un ítem por campo con la clave de la regla que falló (ej. `email` / `emailRequired`). | `POST /auth/login`, `POST /auth/register`, `POST /auth/verify-email`, `POST /auth/resend-code`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/me`, `POST /auth/logout`, `GET /departamentos`, `GET /carreras/opciones`, `GET /materias`, `GET /materias/:id`, `POST /materias`, `PATCH /materias/:id`, `DELETE /materias/:id` |
| `INTERNAL_ERROR` | 500 | Error interno | Falla no prevista del servidor, o una respuesta que no cumple su contrato (un error no declarado, una respuesta con otra forma). El cliente muestra un aviso genérico y permite reintentar. | `POST /auth/login`, `POST /auth/register`, `POST /auth/verify-email`, `POST /auth/resend-code`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `GET /auth/me`, `POST /auth/logout`, `GET /departamentos`, `GET /carreras/opciones`, `GET /materias`, `GET /materias/:id`, `POST /materias`, `PATCH /materias/:id`, `DELETE /materias/:id` |
| `NOT_FOUND` | 404 | Ruta inexistente | No hay ningún endpoint con ese método y esa ruta. No lo declara ningún contrato: puede salir de cualquier pedido. | cualquier pedido |
| `AUTH_INVALID_CREDENTIALS` | 401 | Credenciales incorrectas | El email no existe o la contraseña no coincide. No se distingue cuál de los dos, por seguridad. | `POST /auth/login` |
| `AUTH_EMAIL_NOT_VERIFIED` | 403 | Email sin confirmar | La cuenta existe pero todavía no confirmó su email con el código (HU-01, escenario 4). | `POST /auth/login` |
| `AUTH_LOGIN_LOCKED` | 429 | Ingreso bloqueado | 5 intentos fallidos seguidos con el mismo email bloquean el ingreso por 15 minutos. Trae `retryAfterSeconds` (y el header `Retry-After`) con lo que falta. | `POST /auth/login` |
| `AUTH_SESSION_REQUIRED` | 401 | Sesión requerida | No hay sesión o ya venció. El cliente lleva al login desde cualquier pantalla. | `GET /auth/me`, `GET /departamentos`, `GET /carreras/opciones`, `GET /materias`, `GET /materias/:id`, `POST /materias`, `PATCH /materias/:id`, `DELETE /materias/:id` |
| `AUTH_FORBIDDEN` | 403 | Sin permiso | Hay sesión, pero el rol del usuario no puede hacer esta operación. | `POST /materias`, `PATCH /materias/:id`, `DELETE /materias/:id` |
| `AUTH_EMAIL_DOMAIN_NOT_ALLOWED` | 400 | Dominio de email no permitido | El alta solo admite emails @alu.frlp.utn.edu.ar (HU-01, escenario 3). El front muestra el mismo error del campo email. | `POST /auth/register` |
| `AUTH_EMAIL_TAKEN` | 409 | Email ya registrado | Ya existe una cuenta con ese email. | `POST /auth/register` |
| `AUTH_OTP_INVALID` | 400 | Código incorrecto | El código no coincide con el último enviado. Cuenta como intento fallido. | `POST /auth/verify-email`, `POST /auth/reset-password` |
| `AUTH_OTP_EXPIRED` | 410 | Código vencido | El código superó su vigencia de 15 minutos. Hay que pedir uno nuevo. | `POST /auth/verify-email`, `POST /auth/reset-password` |
| `AUTH_OTP_TOO_MANY_ATTEMPTS` | 429 | Demasiados intentos de verificación | 5 intentos con un código incorrecto bloquean la verificación por 10 minutos; recién después se puede pedir otro código. Trae `retryAfterSeconds` (y el header `Retry-After`) con lo que falta. | `POST /auth/verify-email`, `POST /auth/reset-password` |
| `AUTH_OTP_RESEND_TOO_SOON` | 429 | Reenvío demasiado seguido | Se pidió otro código antes de los 60 segundos del envío anterior. Trae `retryAfterSeconds` (y el header `Retry-After`) con lo que falta. | `POST /auth/resend-code`, `POST /auth/forgot-password` |
| `MATERIA_NOT_FOUND` | 404 | Materia inexistente | No hay ninguna materia con ese id, por ejemplo porque otro administrador la eliminó. | `GET /materias/:id`, `PATCH /materias/:id`, `DELETE /materias/:id` |
| `MATERIA_NAME_TAKEN` | 409 | Nombre de materia repetido | La carrera ya tiene una materia con ese nombre, activa o no. El front lo muestra en el campo nombre. | `POST /materias`, `PATCH /materias/:id` |
| `MATERIA_CARRERA_LOCKED` | 409 | Carrera bloqueada | Se quiso cambiar la carrera de una materia que ya tiene cursadas. | `PATCH /materias/:id` |
| `MATERIA_IN_USE` | 409 | Materia en uso | Se quiso eliminar una materia con cursadas o resúmenes. Hay que desactivarla. | `DELETE /materias/:id` |

## Endpoints

### `POST /auth/login`

Ingresa con email y contraseña; deja la sesión en una cookie. (`auth.login`)

- **Cuerpo:** `email` (string), `password` (string), `remember` (boolean)
- **Respuesta 200:** `user` (object)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_INVALID_CREDENTIALS` | 401 |
| `AUTH_EMAIL_NOT_VERIFIED` | 403 |
| `AUTH_LOGIN_LOCKED` | 429 |

### `POST /auth/register`

Crea la cuenta de un alumno (paso 1 de 2) y le manda el código al email. (`auth.register`)

- **Cuerpo:** `email` (string), `password` (string)
- **Respuesta 201:** `email` (email)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_EMAIL_DOMAIN_NOT_ALLOWED` | 400 |
| `AUTH_EMAIL_TAKEN` | 409 |

### `POST /auth/verify-email`

Confirma el email con el código (paso 2 de 2); deja la sesión en una cookie. (`auth.verifyEmail`)

- **Cuerpo:** `email` (string), `code` (string)
- **Respuesta 200:** `user` (object)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_OTP_INVALID` | 400 |
| `AUTH_OTP_EXPIRED` | 410 |
| `AUTH_OTP_TOO_MANY_ATTEMPTS` | 429 |

### `POST /auth/resend-code`

Manda un código nuevo e invalida el anterior. Responde igual exista o no la cuenta, para no revelar qué emails están registrados. (`auth.resendCode`)

- **Cuerpo:** `email` (string)
- **Respuesta 202:** `retryAfterSeconds?` (integer)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_OTP_RESEND_TOO_SOON` | 429 |

### `POST /auth/forgot-password`

Pide el código para restablecer la contraseña (paso 1 de 2). Acepta cualquier usuario registrado y responde igual exista o no la cuenta, para no revelar qué emails están registrados. (`auth.forgotPassword`)

- **Cuerpo:** `email` (string)
- **Respuesta 202:** `retryAfterSeconds?` (integer)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_OTP_RESEND_TOO_SOON` | 429 |

### `POST /auth/reset-password`

Cambia la contraseña con el código (paso 2 de 2). No inicia sesión: el usuario ingresa con la contraseña nueva. (`auth.resetPassword`)

- **Cuerpo:** `email` (string), `code` (string), `password` (string)
- **Respuesta 200:** —

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_OTP_INVALID` | 400 |
| `AUTH_OTP_EXPIRED` | 410 |
| `AUTH_OTP_TOO_MANY_ATTEMPTS` | 429 |

### `GET /auth/me`

Devuelve el usuario de la sesión, con sus departamentos si es jefe. (`auth.me`)

- **Query:** —
- **Respuesta 200:** `user` (object)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_SESSION_REQUIRED` | 401 |

### `POST /auth/logout`

Cierra la sesión y borra la cookie. Responde igual si ya no había sesión. (`auth.logout`)

- **Cuerpo:** —
- **Respuesta 200:** —

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |

### `GET /departamentos`

Todos los departamentos, ordenados por nombre. Es una lista fija, sin ABMC. (`departamentos.list`)

- **Query:** —
- **Respuesta 200:** `items` (array)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_SESSION_REQUIRED` | 401 |

### `GET /carreras/opciones`

Todas las carreras, activas o no, ordenadas por nombre, para los desplegables. (`carreras.opciones`)

- **Query:** —
- **Respuesta 200:** `items` (array)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_SESSION_REQUIRED` | 401 |

### `GET /materias`

Lista las materias por nombre, con filtros y paginación. La búsqueda no distingue mayúsculas. (`materias.list`)

- **Query:** `texto?` (string), `carreraId?` (string), `departamentoId?` (string), `anio?` (integer), `page?` (integer), `pageSize?` (integer)
- **Respuesta 200:** `items` (array), `total` (integer), `page` (integer), `pageSize` (integer)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_SESSION_REQUIRED` | 401 |

### `GET /materias/:id`

Devuelve una materia. (`materias.detail`)

- **Query:** —
- **Respuesta 200:** `materia` (object)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_SESSION_REQUIRED` | 401 |
| `MATERIA_NOT_FOUND` | 404 |

### `POST /materias`

Crea una materia, activa. (`materias.create`)

- **Cuerpo:** `nombre` (string), `carreraId` (string), `anio` (integer), `departamentoId` (string)
- **Respuesta 201:** `materia` (object)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_SESSION_REQUIRED` | 401 |
| `AUTH_FORBIDDEN` | 403 |
| `MATERIA_NAME_TAKEN` | 409 |

### `PATCH /materias/:id`

Edita los campos que recibe; con `activa`, la desactiva o la reactiva. (`materias.update`)

- **Cuerpo:** `nombre?` (string), `carreraId?` (string), `anio?` (integer), `departamentoId?` (string), `activa?` (boolean)
- **Respuesta 200:** `materia` (object)

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_SESSION_REQUIRED` | 401 |
| `AUTH_FORBIDDEN` | 403 |
| `MATERIA_NOT_FOUND` | 404 |
| `MATERIA_NAME_TAKEN` | 409 |
| `MATERIA_CARRERA_LOCKED` | 409 |

### `DELETE /materias/:id`

Elimina una materia que no esté en uso. (`materias.delete`)

- **Cuerpo:** —
- **Respuesta 200:** —

| Error | HTTP |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `INTERNAL_ERROR` | 500 |
| `AUTH_SESSION_REQUIRED` | 401 |
| `AUTH_FORBIDDEN` | 403 |
| `MATERIA_NOT_FOUND` | 404 |
| `MATERIA_IN_USE` | 409 |


# 2026-CLOUD-GRUPO-22

> Descripción breve de qué hace este proyecto y para quién.

## Estado

Etapa temprana con el stack tecnológico inicializado y sin módulos funcionales todavía.

## Tecnologías

- Lenguaje: TypeScript.
- Backend: NestJS sobre Node.js.
- Frontend: Next.js con App Router y React; formularios con react-hook-form + zod, íconos con
  lucide-react, animaciones con Motion y mocks de API con msw en desarrollo.
- Persistencia: PostgreSQL con Prisma ORM.
- Gestión de paquetes: npm workspaces.

## Estructura del Repositorio

Ver [index.md](./index.md) para un mapa completo de las carpetas y archivos de este repositorio.

## Levantar el entorno local

### Qué instalar

- [Node.js](https://nodejs.org/es/download) 22.22.3 o una posterior de la 22 (incluye npm).
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), abierto. Se usa para la base de
  datos. Si solo vas a trabajar en las pantallas, no hace falta.

### La primera vez

```bash
git clone https://github.com/LuliMeza/2026-CLOUD-GRUPO-22.git
cd 2026-CLOUD-GRUPO-22
git checkout desarrollo
npm run setup
```

`npm run setup` crea los archivos de variables, instala las dependencias, genera el cliente de Prisma y
levanta PostgreSQL. No pisa los archivos de variables que ya tengas ni borra datos.

### Todos los días

```bash
npm run dev
```

Levanta la base, la API y el front en la misma terminal, y muestra las direcciones cuando todo está
listo. `Ctrl+C` corta la API y el front; la base
queda corriendo en Docker (`npm run db:stop` la apaga, sin borrar los datos).

| Qué | Dónde |
|---|---|
| Front | <http://localhost:3002> |
| API | <http://localhost:3001/health> |
| Base de datos | `localhost:5432`; para ver las tablas, `npm run db:studio` |

Después de un `git pull`, corré `npm run setup` otra vez: instala las dependencias nuevas y aplica las
migraciones pendientes.

### Solo el front, sin Docker

```bash
npm run setup -- --sin-base
npm run dev:web
```

### API simulada o real

El front arranca con la API simulada, porque el back todavía no tiene la autenticación. Para ingresar en
`/login` sirve cualquier email con la contraseña `aulaclara`; los demás casos están en
[apps/web/OVERVIEW.md](./apps/web/OVERVIEW.md#probar-sin-backend-mocks).

Para usar la API real, comentá `NEXT_PUBLIC_API_MOCKING=enabled` en `apps/web/.env.local` y reiniciá el
front.

### Otros comandos

| Comando | Qué hace |
|---|---|
| `npm run dev:api` / `npm run dev:web` | Levanta solo la API o solo el front |
| `npm run dev:shared` | Recompila `packages/shared` mientras lo editás (en otra terminal) |
| `npm run db:up` / `npm run db:stop` | Prende o apaga la base |
| `npm run db:migrate` | Crea y aplica una migración después de cambiar `schema.prisma` |
| `npm test` / `npm run build` | Corre los tests / compila todo |

### Si algo falla

| Problema | Solución |
|---|---|
| "No hay base de datos" | Abrí Docker Desktop, esperá a que termine de arrancar y repetí el comando. |
| El puerto 5432 está ocupado, o la base rechaza la contraseña | Suele ser otro PostgreSQL instalado en tu máquina. En `.env`, cambiá el puerto a 5433 en `POSTGRES_PORT` y en `DATABASE_URL`. |
| `setup` falla con "type "Rol" already exists" | Tu base tiene una versión anterior de la migración inicial. Recreala con `npm exec --workspace=@cloud-grupo-22/api -- prisma migrate reset`. **Borra los datos de esa base**: fijate antes que `DATABASE_URL` sea la local. |
| El puerto 3001 o 3002 está ocupado | Quedó otra terminal con la API o el front corriendo: cerrala. |
| PowerShell dice que "la ejecución de scripts está deshabilitada" | Usá Git Bash o la terminal `cmd`. |

Si `DATABASE_URL` apunta a una base remota, como Neon, los scripts no levantan Docker ni aplican
migraciones, para no modificar una base compartida.

## Documentación

Lo esencial vive en [`docs/`](./docs/) — estándares bajo `docs/standards/` y tareas (con sus
decisiones) bajo `docs/tasks/`. Seguimos el principio de **lean documentation** de las
metodologías ágiles: la documentación hay que mantenerla y eso cuesta tiempo, así que solo
documentamos lo que realmente necesitamos, cuando lo necesitamos, en vez de adelantar todo de
entrada. Por ahora, seguir la convención definida alcanza.

## Trabajar con Agentes

Este repo define tres agentes por dominio (backend, frontend, testing). Ver
[.agents/OVERVIEW.md](./.agents/OVERVIEW.md) para su alcance y la metodología de delegación de
tareas.

## Contribuir

Ver [CONTRIBUTING.md](./CONTRIBUTING.md) para nuestro workflow, convenciones de commit y reglas de documentación por carpeta.

## Equipo

Ver [TEAM_CHARTER.md](./TEAM_CHARTER.md) para roles del equipo, acuerdos de trabajo y proceso de toma de decisiones.

## Licencia

_A definir_

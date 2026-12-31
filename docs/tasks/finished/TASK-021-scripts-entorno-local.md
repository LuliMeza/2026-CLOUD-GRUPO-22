# TASK-021: Scripts y guía para levantar el entorno local

Estado: Terminada
Fecha: 2026-12-30

## 1. Contexto y Objetivo

Levantar el proyecto pedía seis pasos a mano y el README no decía cómo configurar el front, que no lee el
`.env` de la raíz. El objetivo es que cualquiera del grupo lo levante con un comando.

## 2. Alcance

- `npm run setup`: variables de entorno, dependencias, cliente de Prisma, base y migraciones.
- `npm run dev`: base, API y front en una sola terminal.
- `npm run db:up` y `npm run db:stop`.
- Guía en el README, con los problemas más comunes.

## 3. Decisiones

- **Scripts en Node, no en Bash**: el grupo usa Windows y así hay una sola versión. Solo usan módulos de
  Node, porque `setup` corre antes de instalar las dependencias.
- **`setup` no pisa los archivos de variables existentes**: pueden tener valores propios.
- **El front arranca con la API simulada**: el back todavía no tiene la autenticación.
- **Con una base remota no se levanta Docker ni se migra**: Neon es compartida, y una migración sin querer
  afectaría a todo el grupo.
- **`dev` compila `packages/shared` una sola vez, antes de arrancar**: `dev:api` y `dev:web` lo compilan
  cada uno, y juntos escribirían los mismos archivos a la vez.
- **`agentRules: false` en Next**: `next dev` creaba `AGENTS.md` y `CLAUDE.md` en `apps/web`, y aparecían
  como archivos sin versionar.

- **Las direcciones se muestran al final, cuando la API y el front responden**: al principio las tapaban los
  logs. Además, `nest start --watch` borraba la terminal en cada compilación; `--preserveWatchOutput` lo evita.

## 4. Exclusiones

- Datos de ejemplo en la base (tarea C1 del plan).
- Correr la API y el front dentro de Docker.

## 5. Criterios de Aceptación

- [x] En un clon nuevo, `npm run setup` y `npm run dev` dejan andando la base, la API y el front.
- [x] `setup` se puede repetir sin perder variables ni datos.
- [x] Sin Docker, con otra versión de Node o con los puertos mal puestos, el mensaje dice qué hacer.
- [x] El README explica cómo levantar el entorno.

## 6. Validaciones

- [x] En Linux con Docker, desde un clon nuevo.
- [x] Aplica migraciones pendientes, y no repite las ya aplicadas.
- [x] En Windows, `npm run dev` levanta la API (Tiago, 2026-12-30).

## 7. Resultado

Hecho (2026-12-30).

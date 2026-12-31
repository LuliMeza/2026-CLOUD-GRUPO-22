// Pasos compartidos por `npm run setup` y `npm run dev`.
// Solo usa módulos de Node: `setup` corre antes de que existan las dependencias. Funciona igual en
// Windows, macOS y Linux.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { connect } from "node:net";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import util from "node:util";

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const enRaiz = (...partes) => resolve(RAIZ, ...partes);

export const paso = (texto) => console.log(`\n▸ ${texto}`);
export const aviso = (texto) => console.log(`  ${texto}`);

/** Corta con un mensaje que dice qué hacer, sin mostrar el stack. */
export function cortar(mensaje) {
  console.error(`\n✗ ${mensaje}\n`);
  process.exit(1);
}

/** Corre un comando desde la raíz. `shell` hace falta para que Windows encuentre `npm` (npm.cmd). */
export function correr(comando, ayuda) {
  const { status } = spawnSync(comando, { cwd: RAIZ, stdio: "inherit", shell: true });
  if (status !== 0) cortar(`Falló: ${comando}${ayuda ? `\n  ${ayuda}` : ""}`);
}

const funciona = (comando) => spawnSync(comando, { cwd: RAIZ, stdio: "ignore", shell: true }).status === 0;

/** Compara la versión de Node con la mínima de `.nvmrc`, dentro de la misma versión mayor. */
export function revisarNode() {
  const minima = readFileSync(enRaiz(".nvmrc"), "utf8").trim().replace(/^v/, "");
  const [mayor, menor, parche] = minima.split(".").map(Number);
  const [a, b, c] = process.versions.node.split(".").map(Number);
  if (a !== mayor || b < menor || (b === menor && c < parche)) {
    cortar(
      `Tenés Node ${process.versions.node} y hace falta la ${minima} o una posterior de la ${mayor}.` +
        `\n  Con nvm: nvm install ${minima} y después nvm use ${minima}. Sin nvm: https://nodejs.org/es/download`,
    );
  }
}

/** Variables como las lee la API: gana la terminal y después el primer archivo que la define. */
function leerVariables() {
  const archivos = ["apps/api/.env.local", ".env.local", "apps/api/.env", ".env"].map((a) => enRaiz(a));
  const valores = archivos.filter((a) => existsSync(a)).map((a) => util.parseEnv(readFileSync(a, "utf8")));
  return Object.assign({}, ...valores.reverse(), process.env);
}

export function puertoAbierto(host, port) {
  return new Promise((listo) => {
    const socket = connect({ host, port, timeout: 2000 });
    const terminar = (abierto) => {
      socket.destroy();
      listo(abierto);
    };
    socket.once("connect", () => terminar(true));
    socket.once("timeout", () => terminar(false));
    socket.once("error", () => terminar(false));
  });
}

/**
 * Deja la base lista: la levanta con Docker y aplica las migraciones pendientes. Si `DATABASE_URL`
 * apunta a otra máquina (por ejemplo Neon) no toca nada: puede ser una base compartida.
 */
export async function prepararBase() {
  const { DATABASE_URL, POSTGRES_PORT = "5432" } = leerVariables();
  if (!DATABASE_URL) cortar("Falta DATABASE_URL en .env. Copiala de .env.example.");
  if (!URL.canParse(DATABASE_URL)) cortar("DATABASE_URL no es una dirección válida. Comparala con la de .env.example.");

  const { hostname, port } = new URL(DATABASE_URL);
  if (!["localhost", "127.0.0.1", "[::1]"].includes(hostname)) {
    aviso("DATABASE_URL apunta a una base remota: no levanto Docker ni aplico migraciones.");
    return;
  }

  const puerto = port || "5432";
  if (funciona("docker info")) {
    if (puerto !== POSTGRES_PORT) {
      cortar(`En .env, DATABASE_URL usa el puerto ${puerto} y POSTGRES_PORT es ${POSTGRES_PORT}. Tienen que ser iguales.`);
    }
    correr(
      "docker compose up -d --wait postgres",
      `Si el puerto ${puerto} está ocupado, cambialo en POSTGRES_PORT y en DATABASE_URL, en .env (por ejemplo, 5433).`,
    );
  } else if (await puertoAbierto(hostname.replace(/^\[|\]$/g, ""), Number(puerto))) {
    aviso(`Docker no está disponible: uso el PostgreSQL que ya responde en el puerto ${puerto}.`);
  } else {
    cortar(
      "No hay base de datos: Docker no está instalado o no está abierto." +
        "\n  Abrí Docker Desktop y volvé a correr el comando." +
        "\n  Para trabajar solo en las pantallas no hace falta: npm run setup -- --sin-base y después npm run dev:web",
    );
  }

  const migraciones = enRaiz("apps/api/prisma/migrations");
  if (existsSync(migraciones) && readdirSync(migraciones, { withFileTypes: true }).some((e) => e.isDirectory())) {
    correr("npm exec --workspace=@cloud-grupo-22/api -- prisma migrate deploy");
  }
}

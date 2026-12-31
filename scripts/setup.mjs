// `npm run setup`: deja el entorno local listo. Se puede correr las veces que haga falta: no pisa los
// archivos de variables que ya existen ni borra datos.
// Con `--sin-base` no usa Docker ni PostgreSQL (alcanza para trabajar en las pantallas).
import { constants, copyFileSync, existsSync, writeFileSync } from "node:fs";
import { aviso, correr, enRaiz, paso, prepararBase, revisarNode } from "./entorno.mjs";

const sinBase = process.argv.includes("--sin-base");

revisarNode();

paso("Variables de entorno");
if (existsSync(enRaiz(".env"))) {
  aviso(".env ya existe: no lo cambio.");
} else {
  copyFileSync(enRaiz(".env.example"), enRaiz(".env"), constants.COPYFILE_EXCL);
  aviso(".env creado a partir de .env.example.");
}

// Next solo lee los .env de su carpeta, así que las variables del front van aparte.
const envWeb = "apps/web/.env.local";
if (existsSync(enRaiz(envWeb))) {
  aviso(`${envWeb} ya existe: no lo cambio.`);
} else {
  writeFileSync(
    enRaiz(envWeb),
    [
      "NEXT_PUBLIC_API_URL=http://localhost:3001",
      "# API simulada en el navegador. Para usar la API real, comentar esta línea y reiniciar el front.",
      "NEXT_PUBLIC_API_MOCKING=enabled",
      "",
    ].join("\n"),
    { flag: "wx" },
  );
  aviso(`${envWeb} creado, con la API simulada activada.`);
}

paso("Dependencias");
correr("npm install");

paso("Cliente de Prisma");
correr("npm run db:generate");

if (!sinBase) {
  paso("Base de datos");
  await prepararBase();
}

console.log(`\n✓ Listo. Para arrancar: ${sinBase ? "npm run dev:web" : "npm run dev"}\n`);

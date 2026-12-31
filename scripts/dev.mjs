// `npm run dev`: levanta la base, la API y el front en una sola terminal. Ctrl+C corta la API y el front.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { RAIZ, aviso, correr, cortar, enRaiz, paso, prepararBase, revisarNode } from "./entorno.mjs";

revisarNode();
if (!existsSync(enRaiz("node_modules")) || !existsSync(enRaiz(".env"))) {
  cortar("El entorno no está preparado. Corré primero: npm run setup");
}

paso("Base de datos");
await prepararBase();

paso("Paquete compartido y estilos");
correr("npm run build:shared");
correr("npm run tokens:build --workspace=@cloud-grupo-22/web");

paso("API y front");
aviso("Front: http://localhost:3002");
aviso("API:   http://localhost:3001/health");
aviso("Para cortar: Ctrl+C\n");

// `--ignore-scripts` saltea los `pre*` de cada uno: compilarían `shared` dos veces a la vez, y ya está.
const proceso = spawn(
  'npx concurrently --kill-others-on-fail -n api,web -c blue,green "npm run dev:api --ignore-scripts" "npm run dev:web --ignore-scripts"',
  { cwd: RAIZ, stdio: "inherit", shell: true },
);
// Ctrl+C les llega a todos: este proceso espera a que los otros cierren.
process.on("SIGINT", () => {});
process.on("SIGTERM", () => proceso.kill("SIGTERM"));
proceso.on("exit", (codigo) => process.exit(codigo ?? 0));

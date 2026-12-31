import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Las reglas para agentes están en la raíz: sin esto, `next dev` crea un AGENTS.md y un CLAUDE.md acá.
  agentRules: false,
};

export default nextConfig;

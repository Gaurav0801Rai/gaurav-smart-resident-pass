// PM2 ecosystem file. Reads env from .env (loaded by tsx's --env-file or
// dotenv-style — see "start" script in package.json). For local dev, copy
// .env.example to .env and edit values; for prod, .env lives on the server.
//
// To start: pm2 start ecosystem.config.cjs
// Logs:     pm2 logs gaurav-srp-api
// Reload:   pm2 reload gaurav-srp-api

const path = require("node:path");
const fs = require("node:fs");

// Load .env into a plain object so PM2 picks it up via `env`.
function loadEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    // strip surrounding quotes if present
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

module.exports = {
  apps: [
    {
      name: "gaurav-srp-api",
      cwd: __dirname,
      script: "npm",
      args: "run start",
      env: loadEnv(),
      max_memory_restart: "300M",
    },
  ],
};

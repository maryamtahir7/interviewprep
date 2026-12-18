import "server-only";
import fs from "node:fs";
import path from "node:path";

let cachedFileEnv = null;

function loadDotEnvFiles() {
  if (cachedFileEnv) return cachedFileEnv;
  const result = {};
  for (const filename of [".env", ".env.local"]) {
    try {
      const fullPath = path.join(process.cwd(), filename);
      if (!fs.existsSync(fullPath)) continue;
      const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const idx = trimmed.indexOf("=");
        if (idx <= 0) continue;
        const key = trimmed.slice(0, idx).trim();
        let val = trimmed.slice(idx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        result[key] = val;
      }
    } catch {
      // Ignore read errors
    }
  }
  cachedFileEnv = result;
  return result;
}

export function getEnvVar(key, fallback = "") {
  const fromProcess = process.env[key];
  if (fromProcess && fromProcess.trim()) return fromProcess.trim();
  const fromFiles = loadDotEnvFiles()[key];
  if (fromFiles && fromFiles.trim()) return fromFiles.trim();
  return fallback;
}

export function isPostgresUrl(value) {
  return typeof value === "string" && (value.startsWith("postgresql://") || value.startsWith("postgres://"));
}

export function getDatabaseUrl() {
  const fromProcess = process.env.DATABASE_URL;
  const fromFiles = loadDotEnvFiles().DATABASE_URL;
  const raw = isPostgresUrl(fromProcess) ? fromProcess : isPostgresUrl(fromFiles) ? fromFiles : fromProcess || fromFiles || "";
  if (!isPostgresUrl(raw)) return raw;

  try {
    const parsed = new URL(raw);
    if (!parsed.searchParams.has("connect_timeout")) parsed.searchParams.set("connect_timeout", "30");
    if (!parsed.searchParams.has("pool_timeout")) parsed.searchParams.set("pool_timeout", "30");
    if (parsed.hostname.includes("-pooler") && !parsed.searchParams.has("pgbouncer")) {
      parsed.searchParams.set("pgbouncer", "true");
    }
    return parsed.toString();
  } catch {
    return raw;
  }
}

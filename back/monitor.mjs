import { execFile } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const execute = promisify(execFile);
const services = /^dscience-(front-(prod|dev)|back(-dev)?|rag|ollama|postgres(-dev)?|mongo(-dev|-express)?|pgadmin|ingestion|preprocessing|prediction|clustering|clasification|inferencia)$/;

async function docker(args) {
  const { stdout } = await execute("docker", args, { timeout: 6000 });
  return stdout.split("\n").filter(Boolean).map(line => JSON.parse(line));
}

async function snapshot() {
  const rows = await docker(["ps", "-a", "--filter", "name=dscience-", "--format", "{{json .}}"]);
  const containers = rows.filter(row => services.test(row.Names));
  const ids = containers.filter(row => row.State === "running").map(row => row.ID);
  const stats = ids.length ? await docker(["stats", "--no-stream", "--format", "{{json .}}", ...ids]) : [];
  const usage = new Map(stats.map(row => [row.Name, row]));
  return containers.map(row => {
    const stat = usage.get(row.Names);
    return {
      id: row.ID, name: row.Names, image: row.Image, status: row.State,
      port: row.Ports || "—", uptime: row.Status,
      cpu: stat?.CPUPerc ?? null, mem: stat?.MemUsage?.split("/")[0].trim() ?? null,
    };
  });
}

// Ejecutar en el anfitrión. El backend recibe únicamente una instantánea.
const target = process.argv[2] || "dscience-back";
if (!["dscience-back", "dscience-back-dev"].includes(target)) throw new Error("Destino inválido");
const data = await snapshot();
if (!data.some(row => row.name === target && row.status === "running")) {
  throw new Error("El backend de D-Science no está activo");
}
const directory = await mkdtemp(join(tmpdir(), "dscience-stats-"));
try {
  const file = join(directory, "stats.json");
  await writeFile(file, JSON.stringify({ timestamp: Date.now(), data }));
  await execute("docker", ["cp", file, target + ":/tmp/dscience-stats.next"], { timeout: 5000 });
  await execute("docker", ["exec", target, "mv", "/tmp/dscience-stats.next", "/tmp/dscience-stats.json"], { timeout: 5000 });
} finally {
  await rm(directory, { recursive: true, force: true });
}

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);

test("Render publie le serveur web Node avec santé et port injectés", async () => {
  const blueprint = await readFile(new URL("render.yaml", root), "utf8").catch(() => "");
  const server = await readFile(new URL("server.js", root), "utf8");

  assert.match(blueprint, /type:\s*web/);
  assert.match(blueprint, /runtime:\s*node/);
  assert.match(blueprint, /buildCommand:\s*npm ci --omit=dev/);
  assert.match(blueprint, /startCommand:\s*npm start/);
  assert.match(blueprint, /healthCheckPath:\s*\/api\/health/);
  assert.match(server, /process\.env\.HOST\s*\|\|\s*"0\.0\.0\.0"/);
});

/**
 * Cross-process slots, so several people or agents can use the studio at once without
 * launching a browser each and flooding a 4-core machine.
 *
 *   await withSlot("render", 2, async () => { ... });
 */
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { setPriority } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LOCK_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", ".cache", "locks");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function isStale(dir) {
  try {
    const pid = Number(readFileSync(join(dir, "pid"), "utf8"));
    try {
      process.kill(pid, 0);
      return false;
    } catch (e) {
      return e.code === "ESRCH";
    }
  } catch {
    // The owner may be between mkdir and writing its pid, so only an old empty lock is stale.
    try {
      return Date.now() - statSync(dir).mtimeMs > 10000;
    } catch {
      return false;
    }
  }
}

function tryAcquire(name, slots) {
  for (let i = 0; i < slots; i += 1) {
    const dir = join(LOCK_ROOT, `${name}-${i}`);
    try {
      mkdirSync(dir);
      writeFileSync(join(dir, "pid"), String(process.pid));
      return dir;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      if (isStale(dir)) rmSync(dir, { recursive: true, force: true });
    }
  }
  return null;
}

export async function withSlot(name, slots, fn, { timeoutMs = 300000 } = {}) {
  // Rendering is patient work: whatever else is running on this computer goes first.
  // Browsers started from here inherit the priority. Speed tests use another slot name and keep theirs.
  if (name === "render") setPriority(15);
  mkdirSync(LOCK_ROOT, { recursive: true });
  const started = Date.now();
  let dir = tryAcquire(name, slots);
  while (!dir) {
    if (Date.now() - started > timeoutMs) {
      throw new Error(`Timed out waiting for a "${name}" slot after ${Math.round(timeoutMs / 1000)}s`);
    }
    await sleep(200 + Math.random() * 250);
    dir = tryAcquire(name, slots);
  }
  const release = () => rmSync(dir, { recursive: true, force: true });
  const onSignal = () => {
    release();
    process.exit(130);
  };
  process.once("SIGINT", onSignal);
  process.once("SIGTERM", onSignal);
  try {
    return await fn();
  } finally {
    process.off("SIGINT", onSignal);
    process.off("SIGTERM", onSignal);
    release();
  }
}

import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const requested = process.argv[2] || "all";
const targets = requested === "all" ? ["firefox", "chromium"] : [requested];

if (!targets.every((target) => ["firefox", "chromium"].includes(target))) {
  throw new Error("Target must be firefox, chromium, or all.");
}

for (const target of targets) {
  const output = resolve(root, "dist", target);
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  await cp(resolve(root, "src", "common"), output, { recursive: true });
  await mkdir(resolve(output, "vendor"), { recursive: true });
  await cp(
    resolve(root, "node_modules", "openpgp", "dist", "openpgp.min.mjs"),
    resolve(output, "vendor", "openpgp.min.mjs")
  );
  await writeFile(
    resolve(output, "manifest.json"),
    await readFile(resolve(root, "src", target, "manifest.json"), "utf8")
  );
}

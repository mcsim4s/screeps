import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const config = JSON.parse(readFileSync(new URL("../screeps.json", import.meta.url), "utf8"));
const packagePath = config.local?.package;

if (typeof packagePath !== "string" || packagePath.length === 0) {
  console.error("Set local.package in screeps.json to the Screeps package.nw path");
  process.exit(1);
}

const client = fileURLToPath(new URL("../node_modules/screeps-steamless-client/dist/index.js", import.meta.url));
const child = spawn(process.execPath, [client, "--package", packagePath], { stdio: "inherit" });

child.on("exit", code => {
  process.exit(code ?? 1);
});

// Build script for @lutaml/opal-runtime.
//
// Emits dist/runtime.js — the Opal runtime only, no user code.
// Uses `opal -c -e 'true'` which compiles an empty program with the
// implicit `require "opal"` (Opal's default), producing the runtime
// IIFE alone.
//
// Usage: node scripts/build.js
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");

function run(cmd) {
  console.error(`$ ${cmd}`);
  try {
    return execSync(cmd, { stdio: ["ignore", "inherit", "inherit"] });
  } catch (err) {
    process.stderr.write(`command failed: ${cmd}\n${err.message}\n`);
    process.exit(1);
  }
}

function ensureDist() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
}

function buildRuntime() {
  const outPath = path.join(DIST, "runtime.js");
  // Compile an empty program; Opal's implicit require "opal" emits
  // the runtime IIFE (~750KB). --no-source-map keeps the output lean.
  run(`bundle exec opal -c --no-source-map -o ${outPath} -e 'true'`);
  const size = fs.statSync(outPath).size;
  console.error(`wrote dist/runtime.js (${(size / 1024).toFixed(1)} KiB)`);
}

function writeTypes() {
  // Opal runtime exposes a single global. No formal types — JS users
  // get an `any` for Opal.* but the runtime is meant to be transparent.
  const dts = `declare const Opal: any;\nexport = Opal;\nexport default Opal;\n`;
  fs.writeFileSync(path.join(DIST, "runtime.d.ts"), dts);
  console.error("wrote dist/runtime.d.ts");
}

ensureDist();
buildRuntime();
writeTypes();
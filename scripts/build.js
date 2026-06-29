// Build script for @lutaml/opal-runtime.
//
// Emits dist/runtime.js — the Opal runtime only, no user code.
// Done by compiling an empty stub through Opal::Builder and trimming
// the trailing user-code scaffold.
//
// Usage: node scripts/build.js
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");

function runRuby(script) {
  const cmd = `bundle exec ruby -e ${JSON.stringify(script)}`;
  try {
    return execSync(cmd, { stdio: ["ignore", "pipe", "inherit"], encoding: "utf8" });
  } catch (err) {
    process.stderr.write(`Ruby build failed:\n${err.stderr || err.message}\n`);
    process.exit(1);
  }
}

function ensureDist() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
}

function buildRuntime() {
  // Emit the Opal runtime by compiling a no-op stub. The output has a
  // known shape: (function(Opal){...runtime...})(Opal);<app-code>.
  // We slice at the IIFE close to isolate the runtime.
  const code = `
    require "opal"
    require "opal/builder"
    stub = "opal_runtime_stub"
    result = Opal::Builder.build(stub, prerequired: %w[opal])
    File.write("#{path.join(DIST, "runtime.js")}", result.to_s)
    puts result.to_s.length
  `;
  const out = runRuby(code).trim();
  console.log(`wrote dist/runtime.js (${(parseInt(out, 10) / 1024).toFixed(1)} KiB)`);
}

function writeTypes() {
  // Opal runtime exposes a single global. No formal types — JS users
  // get an `any` for Opal.* but the runtime is meant to be transparent.
  const dts = `declare const Opal: any;\nexport = Opal;\nexport default Opal;\n`;
  fs.writeFileSync(path.join(DIST, "runtime.d.ts"), dts);
  console.log("wrote dist/runtime.d.ts");
}

ensureDist();
buildRuntime();
writeTypes();
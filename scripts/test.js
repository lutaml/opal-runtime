// Smoke test for @lutaml/opal-runtime — verify runtime loads and
// exposes the Opal global.
const path = require("path");
const fs = require("fs");

const runtimePath = path.join(__dirname, "..", "dist", "runtime.js");
if (!fs.existsSync(runtimePath)) {
  console.error(`missing artifact: ${runtimePath}`);
  process.exit(1);
}

require(runtimePath);

const Opal = globalThis.Opal;
if (typeof Opal !== "object") {
  console.error("Opal global not initialized");
  process.exit(1);
}
if (typeof Opal.require !== "function") {
  console.error("Opal.require not available");
  process.exit(1);
}

const moduleCount = Object.keys(Opal.modules || {}).length;
console.log(`✓ runtime exposed Opal global (${moduleCount} modules)`);
process.exit(0);
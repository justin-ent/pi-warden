// Runs the test suite in the runtime each file needs: `node scripts/tests.mjs node` or `node scripts/tests.mjs host`.
//
// omp 19.4+ loads extensions on Bun, and its UI library @oh-my-pi/pi-tui imports Bun's built-in modules (`bun`,
// `bun:ffi`, …) while it loads. A test file that reaches it cannot run under Node, so it runs under `bun test`. That is
// every file that imports src/extension.ts, src/panel.ts, src/widget-render.ts, or src/omp-compat.ts, and every file
// that loads the extension through a test host at run time. Every other file runs under Node, as upstream does. Both
// runtimes load tests/setup-env.ts first. Add a file to HOST_TESTS when it starts to do either.
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";

const HOST_TESTS = new Set([
  "extension-omp-notice.test.ts",
  "extension-warden-s1.test.ts",
  "extension.test.ts",
  "host-dirs.test.ts",
  "host-tui.test.ts",
  "judge-input.test.ts",
  "omp-compat.test.ts",
  "panel-config.test.ts",
  "panel.test.ts",
  "session.test.ts",
  "shape.test.ts",
  "steer-delivery.test.ts",
  "trial.test.ts",
  "widget.test.ts",
]);

const runtime = process.argv[2];
if (runtime !== "node" && runtime !== "host") {
  console.error("usage: node scripts/tests.mjs node|host");
  process.exit(2);
}
const files = readdirSync("tests").filter(name => name.endsWith(".test.ts"));
const missing = [...HOST_TESTS].filter(name => !files.includes(name));
if (missing.length) {
  console.error(`scripts/tests.mjs: HOST_TESTS names files that no longer exist: ${missing.join(", ")}`);
  process.exit(1);
}
const selected = files.filter(name => HOST_TESTS.has(name) === (runtime === "host")).map(name => `./tests/${name}`);
const result = runtime === "host"
  ? spawnSync("bun", ["test", "--preload", "./tests/setup-env.ts", ...selected], { stdio: "inherit" })
  : spawnSync(process.execPath, ["--import", "tsx", "--import", "./tests/setup-env.ts", "--test", ...selected], { stdio: "inherit" });
process.exit(result.status ?? 1);

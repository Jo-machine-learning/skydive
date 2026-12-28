const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { address, model, modelFiles } = require("../app/local-only");
const files = modelFiles();
const children = new Set();
let closing = false;

function shutdown(code) {
  if (closing) return;
  closing = true;
  for (const child of children) child.kill();
  process.exitCode = code;
}
function launch(command, args, options = {}) {
  const child = spawn(command, args, { stdio: "inherit", ...options });
  children.add(child);
  child.once("exit", () => children.delete(child));
  child.once("error", (error) => {
    console.error(error.message);
    shutdown(1);
  });
  return child;
}
async function ready() {
  try {
    const props = await fetch(address.replace("/v1", "/props"), {
      signal: AbortSignal.timeout(2000),
    });
    if (!props.ok) return false;
    const info = await props.json();
    return info.model_alias === model && info.modalities?.vision === true;
  } catch {
    return false;
  }
}
async function main() {
  const commandsOnly = process.argv.includes("--commands-only") ||
    Object.values(files).some((file) => !fs.existsSync(file));
  if (commandsOnly) console.log("Starting built-in commands. Local AI files are optional.");
  if (!commandsOnly && !(await ready())) {
    for (const [kind, file] of Object.entries(files)) {
      if (!fs.existsSync(file))
        throw Error("Missing " + kind + ": " + file + ". See LOCAL_SETUP.md.");
    }
    const server = launch(
      files.server,
      [
        "-m",
        files.model,
        "--mmproj",
        files.projector,
        "--alias",
        model,
        "--host",
        "127.0.0.1",
        "--port",
        "8788",
        "--offline",
        "-t",
        "4",
        "-c",
        "8192",
        "-np",
        "1",
        "-ngl",
        "0",
        "--reasoning",
        "off",
      ],
      { cwd: path.dirname(files.server), windowsHide: true },
    );
    server.once("exit", (code) => {
      if (!closing) {
        console.error("Local model server exited:", code);
        shutdown(1);
      }
    });
    const deadline = Date.now() + 600000;
    while (!closing && !(await ready())) {
      if (Date.now() > deadline)
        throw Error(
          "Local vision server did not become ready. Check the model and projector.",
        );
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
  if (closing) return;
  const desktop = launch(process.execPath, [path.join(__dirname, "start.js")], {
    env: { ...process.env, JAW_LOCAL_ONLY: "1", JAW_COMMANDS_ONLY: commandsOnly ? "1" : "0" },
  });
  desktop.once("exit", (code) => shutdown(code ?? 1));
}
process.on("SIGINT", () => shutdown(130));
process.on("SIGTERM", () => shutdown(143));
main().catch((error) => {
  console.error(error.message);
  shutdown(1);
});

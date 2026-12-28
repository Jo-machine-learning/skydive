const path = require("node:path");
const fs = require("node:fs");

const address = "http://127.0.0.1:8788/v1";
const model = "jaw-qwen3.5-4b";

function localPreferences(saved = {}) {
  return {
    language: saved.language,
    shortcut: saved.shortcut,
    show: saved.show,
    voice: saved.voice !== false,
    autoListen: false,
    provider: "custom",
    customBaseUrl: address,
    models: { custom: model },
    onboarded: true,
    automaticUpdates: false,
    reviewMode: "matters",
    shareControls: false,
  };
}

function modelFiles(env = process.env) {
  const directory =
    env.JAW_MODEL_DIR ||
    (process.platform === "win32" && fs.existsSync("L:/LLM/Model")
      ? "L:/LLM/Model"
      : path.resolve(__dirname, "../models"));
  return {
    model: env.JAW_MODEL_PATH || path.join(directory, "Qwen3.5-4B-Q4_K_M.gguf"),
    projector: env.JAW_MMPROJ_PATH || path.join(directory, "mmproj-F16.gguf"),
    server:
      env.JAW_LLAMA_SERVER ||
      path.join(
        directory,
        "runtime",
        process.platform === "win32" ? "llama-server.exe" : "llama-server",
      ),
  };
}
module.exports = { address, model, localPreferences, modelFiles };

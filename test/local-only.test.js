const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  address,
  model,
  localPreferences,
  modelFiles,
} = require("../app/local-only");

test("local mode overrides previous cloud settings", () => {
  const prefs = localPreferences({
    provider: "openai",
    customBaseUrl: "https://example.org",
    openaiKey: "example",
    voice: false,
  });
  assert.equal(prefs.provider, "custom");
  assert.equal(prefs.customBaseUrl, address);
  assert.equal(prefs.models.custom, model);
  assert.equal(prefs.automaticUpdates, false);
  assert.equal(prefs.openaiKey, undefined);
  assert.equal(prefs.onboarded, true);
});

test("model paths can be overridden without changing the project", () => {
  const files = modelFiles({
    JAW_MODEL_PATH: "model.gguf",
    JAW_MMPROJ_PATH: "projector.gguf",
    JAW_LLAMA_SERVER: "llama-server",
  });
  assert.deepEqual(files, {
    model: "model.gguf",
    projector: "projector.gguf",
    server: "llama-server",
  });
});

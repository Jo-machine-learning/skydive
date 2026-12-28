# Local setup

The source launcher starts built-in commands immediately when optional model files are missing. If present, it looks for the following files on Windows when `L:/LLM/Model` exists.

- `L:/LLM/Model/Qwen3.5-4B-Q4_K_M.gguf`
- `L:/LLM/Model/mmproj-F16.gguf`
- `L:/LLM/Model/runtime/llama-server.exe`

On other machines it looks under the project’s `models` directory, using `runtime/llama-server` on Unix. You can override paths before starting.

```powershell
$env:JAW_MODEL_DIR = 'D:/models'
$env:JAW_MODEL_PATH = 'D:/models/Qwen3.5-4B-Q4_K_M.gguf'
$env:JAW_MMPROJ_PATH = 'D:/models/mmproj-F16.gguf'
$env:JAW_LLAMA_SERVER = 'D:/llama/llama-server.exe'
npm start
```

Only set overrides you need. The projector must match the model architecture. A recent llama.cpp server is required. The launcher checks that the server reports vision support before opening Opensky. Port 8788 must be available.

The Qwen3.5 4B model and projector are available from [Unsloth’s GGUF repository](https://huggingface.co/unsloth/Qwen3.5-4B-GGUF). Download only from a source you trust and check the model license. The supplied model and runtime are not included in this repository. Ollama’s model store is separate and is not needed for this setup.

The default server uses CPU inference, four threads and an 8192-token context. The first load can take a minute or longer. For voice, install the upstream Whisper component described in `docs/local.md` and enable Voice in Settings. Screen interaction and model accuracy depend on the desktop and model.

The portable Windows build contains built-in commands. Optional model inference is available through the source launcher.

## Local voice on Windows x64

Run `npm run setup:voice` once to download the pinned whisper.cpp 1.8.3 server and multilingual base model. The installer verifies their SHA-256 hashes. Restart Opensky, then enable Voice in Settings. The microphone is used only when listening is enabled.

For other platforms, use the upstream `npm run whisper` build instructions and requirements.

## Fast, model-free Windows build

The portable Windows x64 build starts with built-in commands and uses the installed Windows speech recognizer when available. It requires no AI model or API key. Voice depends on the Windows speech language pack already installed.

Maintainers can build the portable folder with Node.js 24:

```powershell
npm ci --ignore-scripts
npm run build:portable
```

Share `dist/local/Opensky-Local-Windows-x64.exe` in GitHub Releases. Users double-click it without Node.js or downloads at startup. The build process downloads Electron and packaging tools if they are not cached.

Built-in mode handles supported commands such as opening apps, scrolling, and labeling. General AI questions and screenshot reasoning require the optional Qwen model and llama.cpp setup described above.

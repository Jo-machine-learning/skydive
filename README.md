<p align="center">
  <img src="assets/skydive-banner.png" alt="JAW Skydive — Your computer, by voice" width="100%">
</p>

# Skydive

<p align="center">
  <img src="assets/icon.png" alt="JAW logo" width="72">
</p>

**BY JAW John amin**

Skydive is a desktop assistant for voice and text commands. It can open applications, scroll, label the screen and run supported desktop commands locally. Connect an AI provider for questions and screen-aware assistance.

## Features

- Built-in commands work without an AI model or API key.
- Windows voice uses the installed speech recognizer when available.
- Optional API providers include OpenAI, Google, OpenRouter and other supported gateways.
- Connect a local OpenAI-compatible server for model-based assistance on your PC.
- Desktop actions retain the original project’s confirmation controls.

## Download and run on Windows

Download **Skydive-Windows-x64.exe** from [Releases](https://github.com/Jo-machine-learning/skydive/releases), then double-click it. The portable build runs built-in commands without installing Node.js or downloading a model. Voice requires an installed Windows speech recognizer.

Try typing **open Notepad**, **scroll down** or **label Hello**.

## Use an API

Open **Settings → Local AI → Switch**, choose **API key**, and select your provider. Enter your own key and follow the connection prompts. Provider usage may incur charges. Screen content can be sent to the selected provider when you request AI assistance.

## Build from source

Install Node.js 24, then run these commands from the project folder.

    npm ci --ignore-scripts
    npm run build:portable

The Windows x64 executable is written to **dist/local/Skydive-Windows-x64.exe**. Building downloads Electron and packaging tools if they are not cached.

For development, run **node node_modules/electron/install.js** after installing dependencies, then **npm start**. The source launcher uses an optional local Qwen model if configured and otherwise starts built-in commands. See [LOCAL_SETUP.md](LOCAL_SETUP.md) for local models and voice options.

## Credits and license

Copyright (c) 2026 JAW John amin for local modifications. Based on [Opensky](https://github.com/saadkamal/opensky), Copyright (c) 2026 Saad Kamal and Opensky contributors. Distributed under the [MIT License](LICENSE). Third-party components retain their respective licenses.

[Upstream documentation](README.upstream.md)

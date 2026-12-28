const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

function invoke(input, signal) {
  signal?.throwIfAborted();
  const script = fs.readFileSync(path.join(__dirname, "windows-speech.ps1"), "utf8");
  return new Promise((resolve, reject) => {
    const child = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
      windowsHide: true, stdio: ["pipe", "pipe", "ignore"],
    });
    let output = "";
    const cancel = () => child.kill();
    const timer = setTimeout(cancel, 15000);
    signal?.addEventListener("abort", cancel, { once: true });
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (data) => { output += data; });
    child.stdin.on("error", () => {});
    child.once("error", reject);
    child.once("close", (code) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", cancel);
      if (signal?.aborted) return reject(signal.reason);
      try {
        const result = JSON.parse(output.trim());
        if (code !== 0 || result.error) throw Error();
        resolve(result);
      } catch { reject(Error("Voice couldn’t start. Try again, or reopen Opensky. You can still type.")); }
    });
    child.stdin.end(input + "\n");
  });
}
async function ready() {
  return (await invoke("PROBE").catch(() => null))?.ready === true;
}
async function transcribe(audio, signal) {
  const data = audio.slice(audio.indexOf(",") + 1);
  return (await invoke(data, signal)).text || "";
}
module.exports = { ready, transcribe };

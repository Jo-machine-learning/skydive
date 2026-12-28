module.exports = {
  appId: "app.opensky.local",
  productName: "Skydive",
  copyright: "Copyright (c) 2026 JAW John amin, Saad Kamal and Opensky contributors",
  artifactName: "Skydive-Windows-x64.exe",
  compression: "store",
  directories: { output: "dist/local" },
  files: ["app/**", "assets/**", "!node_modules/@tesseract.js-data/eng/4.0.0/**"],
  extraResources: [
    { from: "vendor/controls/win-x64/opensky-controls.exe", to: "controls/opensky-controls.exe" },
    "LICENSE",
  ],
  npmRebuild: false,
  win: { target: "portable", icon: "assets/icon.png" },
};

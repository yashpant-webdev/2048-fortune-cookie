#!/usr/bin/env node

import { execSync } from "child_process";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, "..");

// Read version from package.json
const packageJson = JSON.parse(
  readFileSync(join(rootDir, "package.json"), "utf-8"),
);
const version = packageJson.version.replace(/\./g, "_");
const zipName = `2048_game_${version}.zip`;

console.log(`Creating ${zipName}...`);

// Create zip file from dist folder
execSync(`cd dist && zip -r ../${zipName} . && cd ..`, {
  cwd: rootDir,
  stdio: "inherit",
});

console.log(`\u2713 ${zipName} created successfully!`);

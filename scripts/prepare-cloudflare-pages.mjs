import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const manifestPath = path.join(root, "asset-manifest.json");
const indexPath = path.join(root, "index.html");
const output = path.join(root, "dist");

function fail(message) {
  console.error(`ChatBee Pages validation failed: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(indexPath) || !fs.statSync(indexPath).isFile() || fs.statSync(indexPath).size === 0) {
  fail("root index.html is missing or empty");
}
if (!fs.existsSync(manifestPath)) fail("asset-manifest.json is missing");
if (/<script[^>]*>\\s*window\\.AUTH_PROVIDER\\s*=/.test(fs.readFileSync(indexPath, "utf8"))) fail("static Pages mode must not enable server-backed AUTH_PROVIDER sessions without the Express API");

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
} catch (error) {
  fail(`asset-manifest.json is invalid JSON: ${error.message}`);
}

if (!manifest.files || typeof manifest.files !== "object" || Array.isArray(manifest.files) || !Object.keys(manifest.files).length) {
  fail("asset-manifest.json must contain a non-empty files object");
}

const sourceAssets = new Set();
for (const [name, rawPath] of Object.entries(manifest.files)) {
  if (typeof rawPath !== "string" || !rawPath.trim()) fail(`manifest entry ${name} has no asset path`);
  if (rawPath.startsWith("https://") || rawPath.startsWith("http://") || rawPath.startsWith("//")) continue;
  const relative = rawPath.startsWith("/") ? rawPath.slice(1) : rawPath;
  const resolved = path.resolve(root, relative);
  if (!resolved.startsWith(root + path.sep)) fail(`manifest entry ${name} escapes the repository`);
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile() || fs.statSync(resolved).size === 0) {
    fail(`referenced asset is missing or empty: ${relative}`);
  }
  sourceAssets.add(relative);
}

for (const entry of manifest.entrypoints || []) {
  if (typeof entry !== "string" || !entry.trim()) fail("manifest contains an invalid entrypoint");
  const entryPath = entry.startsWith("/") ? entry.slice(1) : entry;
  const resolved = path.resolve(root, entryPath);
  if (!resolved.startsWith(root + path.sep) || !fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    fail(`entrypoint is missing: ${entry}`);
  }
}

const required = [
  "static/js/main.79fa24d5.js",
  "static/css/main.4ef16cb2.css",
  "6ed84cbe25708bd26f4f.worker.js",
  "manifest.json",
  "favicon.ico",
];
for (const asset of required) {
  const full = path.join(root, asset);
  if (!fs.existsSync(full) || !fs.statSync(full).isFile() || fs.statSync(full).size === 0) {
    fail(`required runtime asset is missing: ${asset}`);
  }
}

fs.rmSync(output, { recursive: true, force: true });
function shouldPublish(relative) {
  const normalized = relative.split(path.sep).join("/");
  if (!normalized) return true;
  if (normalized === "dist" || normalized.startsWith("dist/")) return false;
  if (normalized === ".git" || normalized.startsWith(".git/")) return false;
  if (normalized === ".github" || normalized.startsWith(".github/")) return false;
  if (normalized.endsWith(".map")) return false;
  if (["DEPLOYMENT.md", "README.md", "LICENSE"].includes(normalized)) return false;
  return true;
}
function copyPublishedTree(source, destination, relative = "") {
  fs.mkdirSync(destination, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const childRelative = relative ? path.join(relative, entry.name) : entry.name;
    if (!shouldPublish(childRelative)) continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      copyPublishedTree(from, to, childRelative);
    } else if (entry.isFile()) {
      fs.copyFileSync(from, to);
    }
  }
}
copyPublishedTree(root, output);

const published = path.join(output, "index.html");
if (!fs.existsSync(published) || fs.statSync(published).size === 0) fail("dist/index.html was not produced");
for (const asset of required) {
  const full = path.join(output, asset);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) fail(`published runtime asset is missing: ${asset}`);
}
function findMaps(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? findMaps(full) : entry.name.endsWith(".map") ? [full] : [];
  });
}
const maps = findMaps(output);
if (maps.length) fail(`source maps must not be published: ${maps.join(", ")}`);

console.log(`ChatBee Pages assets validated. Checked ${sourceAssets.size} manifest assets and ${(manifest.entrypoints || []).length} entrypoints.`);
console.log("Prepared dist/ without source maps, repository metadata or internal deployment docs.");

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const rules = path.join(root, "deploy", "site-publication.rules");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "rider-deploy-test-"));
const source = path.join(temp, "source");
const dest = path.join(temp, "destination");

function write(base, name, content) {
  const file = path.join(base, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

try {
  fs.mkdirSync(source);
  fs.mkdirSync(dest);
  for (const [file, content] of Object.entries({
    "index.html": "public",
    "version.json": "{}",
    "assets/css/styles.css": "styles",
    "assets/.secret": "secret",
    "assets/images/old.bak": "backup",
    "apk/rider-client.apk": "new-client",
    "apk/rider-bike.apk": "new-bike",
    "apk/private.apk": "private",
    "node_modules/private.js": "private",
    ".venv/private": "private",
    "scripts/private.js": "private",
    "package.json": "private",
    "unexpected.html": "private",
  })) write(source, file, content);
  write(dest, "apk/rider-client.apk", "old");
  write(dest, "apk/previous.apk", "keep");
  write(dest, "assets/obsolete.css", "obsolete");
  write(dest, "existing-private.txt", "keep");

  const result = spawnSync("rsync", [
    "-a", "--delete", "--safe-links", "--filter", `merge ${rules}`,
    `${source}/`, `${dest}/`,
  ], { encoding: "utf8" });
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr);

  const read = name => fs.readFileSync(path.join(dest, name), "utf8");
  const exists = name => fs.existsSync(path.join(dest, name));
  assert.equal(read("index.html"), "public");
  assert.equal(read("version.json"), "{}");
  assert.equal(read("assets/css/styles.css"), "styles");
  assert.equal(read("apk/rider-client.apk"), "new-client");
  assert.equal(read("apk/rider-bike.apk"), "new-bike");
  assert.equal(read("apk/previous.apk"), "keep");
  assert.equal(read("assets/obsolete.css"), "obsolete");
  assert.equal(read("existing-private.txt"), "keep");
  for (const name of [
    "assets/.secret", "assets/images/old.bak",
    "apk/private.apk", "node_modules", ".venv", "scripts", "package.json",
    "unexpected.html",
  ]) assert.equal(exists(name), false, `${name} ne doit pas être publié`);
  console.log("OK  liste de publication, suppression contrôlée et protection des APK");
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

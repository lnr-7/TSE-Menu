const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DEBOUNCE_MS = 12000; // 12 sec after last save
const WATCH_DIRS = ["src", "public", "data"];
const IGNORE = /node_modules|\.next|\.git|\.vercel/;

let timer = null;
let deploying = false;

function log(msg) {
  const t = new Date().toLocaleTimeString("en-IN", { hour12: true });
  console.log(`  [${t}]  ${msg}`);
}

function deploy() {
  if (deploying) return;
  deploying = true;
  try {
    const status = execSync("git status --porcelain", { cwd: ROOT, encoding: "utf8" }).trim();
    if (!status) {
      log("No changes to deploy.");
      deploying = false;
      return;
    }

    const changed = status.split("\n").length;
    log(`${changed} file(s) changed. Deploying...`);

    execSync("git add -A", { cwd: ROOT });

    const timestamp = new Date().toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: true,
    });
    const msg = `auto-deploy: ${timestamp}`;
    execSync(`git commit -m "${msg}"`, { cwd: ROOT });
    execSync("git push origin main", { cwd: ROOT, timeout: 30000 });

    log("Pushed to GitHub. Vercel deploying...");
    log("Live in ~60-90 sec at thesteamengine.vercel.app");
  } catch (err) {
    log("Deploy failed: " + (err.message || err));
  }
  deploying = false;
}

function scheduleDeply() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(deploy, DEBOUNCE_MS);
}

function watchDir(dir) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return;
  fs.watch(full, { recursive: true }, (event, filename) => {
    if (!filename || IGNORE.test(filename)) return;
    log(`Change: ${dir}/${filename}`);
    scheduleDeply();
  });
}

console.log("");
console.log("  ========================================");
console.log("  TSE Auto-Deploy");
console.log("  ========================================");
console.log("  Watching: src/, public/, data/");
console.log("  Debounce: 12 sec after last save");
console.log("  Target:   thesteamengine.vercel.app");
console.log("  ----------------------------------------");
console.log("  Edit files. Save. Auto-deploys.");
console.log("  Press Ctrl+C to stop.");
console.log("  ========================================");
console.log("");

WATCH_DIRS.forEach(watchDir);

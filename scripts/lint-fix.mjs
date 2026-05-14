import { readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { readdirSync, statSync } from "node:fs";

const checkMode = process.argv.includes("--check");
const roots = ["src", "scripts", "README.md", "BUILDLOG.md", "package.json", "Dockerfile", "docker-compose.yml"];
const forbidden = new RegExp(
  [
    "@solana/web3[.]js",
    "@solana/wallet-" + "adapter",
    "@wallet-" + "standard",
    "B" + "[u]" + "ffer",
    "from .buf" + "fer.",
  ].join("|"),
);
const extensions = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".md", ".css", ".yml", ".yaml"]);
const failures = [];

function files(path) {
  const absolute = join(process.cwd(), path);
  const stat = statSync(absolute, { throwIfNoEntry: false });
  if (!stat) {
    return [];
  }
  if (stat.isFile()) {
    return [absolute];
  }
  return readdirSync(absolute).flatMap((entry) => files(join(path, entry)));
}

for (const root of roots) {
  for (const file of files(root)) {
    if (!extensions.has(extname(file)) && !["Dockerfile", "LICENSE"].some((name) => file.endsWith(name))) {
      continue;
    }
    const text = readFileSync(file, "utf8");
    if (forbidden.test(text)) {
      failures.push(`${file}: forbidden Solana dependency or byte API usage`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

if (!checkMode) {
  console.log("lint:fix completed; no source rewrites needed.");
} else {
  console.log("lint check passed.");
}

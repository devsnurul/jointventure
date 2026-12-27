// Writes the licence of every package the app is built from, for the page the app links to. Run it after changing a dependency, with everything installed.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const { packages } = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8"));
const byText = new Map();
for (const [path, { dev, optional, version, license }] of Object.entries(packages)) {
  if (!path || dev) continue;
  let files;
  try {
    files = readdirSync(join(root, path));
  } catch (error) {
    if (optional) continue; // For another kind of computer, so not in the app.
    throw error;
  }
  const file = files.find((f) => /^(licen[cs]e|copying)/i.test(f));
  const text = file ? readFileSync(join(root, path, file), "utf8").replaceAll("\r\n", "\n").trim() : `Licence: ${license ?? "see the package"}`;
  byText.set(text, [...(byText.get(text) ?? []), `${path.split("node_modules/").at(-1)} ${version}`]);
}
const parts = [...byText].map(([text, names]) => `${[...new Set(names)].sort().join("\n")}\n\n${text}`);
writeFileSync(join(root, "../web/public/app-licences.txt"), `The Joint Venture app is free software under AGPL-3.0. It is built from the packages below, each under its own licence.\n\n${parts.join(`\n\n${"-".repeat(70)}\n\n`)}\n`);

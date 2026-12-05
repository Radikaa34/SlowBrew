// Downloads every photograph in src/data/photos.json into public/photos at three widths.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const photos = JSON.parse(await readFile(path.join(root, "src/data/photos.json"), "utf8"));
const widths = [640, 1200, 2000];
await mkdir(path.join(root, "public/photos"), { recursive: true });

const done = [];
const failed = [];
for (const [id, p] of Object.entries(photos)) {
  try {
    for (const w of widths) {
      const res = await fetch(`${p.src}?fm=jpg&fit=max&q=72&w=${w}`);
      if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) throw new Error(`HTTP ${res.status}`);
      await writeFile(path.join(root, `public/photos/${id}-${w}.jpg`), Buffer.from(await res.arrayBuffer()));
    }
    done.push(id);
    console.log("saved ", id);
  } catch (e) {
    failed.push(id);
    console.error("FAILED", id, e.message);
  }
}
await writeFile(path.join(root, "src/data/local-photos.json"), JSON.stringify(done));
console.log(`\n${done.length} saved, ${failed.length} failed.`);
if (failed.length) process.exitCode = 1;

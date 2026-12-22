import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../public/", import.meta.url));
function directory(path) {
  const files = new Set(readdirSync(path));
  return (name) => {
    if (!files.has(name)) throw new Error(`Missing or misnamed file: ${join(path, name)}`);
    return readFileSync(join(path, name));
  };
}

const asset = directory(root);
if (!asset("Resume.pdf").subarray(0, 5).equals(Buffer.from("%PDF-")))
  throw new Error("Invalid resume");
if (!asset("monogram.svg").includes("<svg")) throw new Error("Invalid monogram");
for (const size of ["small", "large"]) {
  const frame = directory(join(root, "sequence", size));
  for (let i = 1; i <= 241; i++) {
    const name = `${String(i).padStart(3, "0")}.webp`;
    const data = frame(name);
    if (data.toString("ascii", 8, 12) !== "WEBP" || data.readUInt32LE(4) + 8 !== data.length) {
      throw new Error(`Invalid frame: ${size}/${name}`);
    }
  }
}
console.log("Checked the resume, monogram and 482 WebP frames.");

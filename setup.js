// One-time setup: downloads EmulatorJS and the console "cores" it needs into public/ejs/.
//
//   node setup.js
//
// Nothing from EmulatorJS is stored in this repository. This script fetches the official packages from the npm
// registry, checks each download against a known fingerprint (so a damaged or altered file is refused) and unpacks
// it. It needs Node.js 18 or newer and no extra packages. Running it again simply replaces the files.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const crypto = require("crypto");

// EmulatorJS and its cores must be the same version: a core built for one version does not work with another.
const VERSION = "4.2.3";
const OUT = path.join(__dirname, "public", "ejs");

// To add a console later, add its core here. The fingerprint comes from:
//   npm view @emulatorjs/core-<name>@<version> dist.integrity      (the part after "sha512-")
const PACKAGES = [
  { name: "emulatorjs", sha512: "7z3qaA4LwyurhuGvdMUDF9xJpEbxC3SNy9+E9tSaOsRo8FCS2QXam/0k/lc9kqHWRFIlLKWahNjPAStyL0rFnw==" },
  { name: "core-mgba", sha512: "daiHzZQKEr+P9fra7j5YoEAXiyYUEtBhFQ8EAV/SeCtrkvqtayU7GQ9LYgoSgzkKSwsbNSskApqGuA9EGARYPA==" }, // Game Boy Advance
];

// Where a file from a package goes inside public/ejs/ (null = not needed).
function destination(pkg, file) {
  if (pkg.name === "emulatorjs") return file.startsWith("data/") ? file.slice("data/".length) : null;
  return file.endsWith(".data") || file.startsWith("reports/") ? "cores/" + file : null;
}

// A .tgz is a gzip-compressed "tar" archive: files one after another, each preceded by a 512-byte header that holds
// its name and size.
function untar(buf) {
  const files = [];
  const text = (header, from, to) => header.toString("utf8", from, to).replace(/\0[\s\S]*$/, "");
  for (let pos = 0; pos + 512 <= buf.length;) {
    const header = buf.subarray(pos, pos + 512);
    if (header[0] === 0) break; // an empty header marks the end of the archive
    const size = parseInt(text(header, 124, 136), 8) || 0;
    const type = text(header, 156, 157);
    const folder = text(header, 345, 500);
    if (type === "0" || type === "") { // a regular file
      files.push({ name: (folder ? folder + "/" : "") + text(header, 0, 100), data: buf.subarray(pos + 512, pos + 512 + size) });
    }
    pos += 512 + Math.ceil(size / 512) * 512; // contents are padded to a multiple of 512 bytes
  }
  return files;
}

async function main() {
  for (const pkg of PACKAGES) {
    const url = `https://registry.npmjs.org/@emulatorjs/${pkg.name}/-/${pkg.name}-${VERSION}.tgz`;
    process.stdout.write(`Downloading ${pkg.name} ${VERSION} ... `);
    const res = await fetch(url).catch(() => { throw new Error(`could not reach registry.npmjs.org. Check your internet connection and try again.`); });
    if (!res.ok) throw new Error(`the download failed (HTTP ${res.status}): ${url}`);
    const tgz = Buffer.from(await res.arrayBuffer());
    if (crypto.createHash("sha512").update(tgz).digest("base64") !== pkg.sha512) {
      throw new Error(`${pkg.name}: the downloaded file does not match its expected fingerprint, so it was not used.`);
    }
    let count = 0;
    for (const f of untar(zlib.gunzipSync(tgz))) {
      const to = destination(pkg, f.name.replace(/^package\//, ""));
      if (!to) continue;
      const file = path.join(OUT, to);
      if (!file.startsWith(OUT + path.sep)) continue; // never write outside public/ejs
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, f.data);
      count++;
    }
    console.log(`${count} files (${(tgz.length / 1e6).toFixed(1)} MB)`);
  }

  // The npm package ships EmulatorJS as separate, readable source files, but its loader first looks for a single
  // combined file. Joining them here is what EmulatorJS's own build step does (minus the shrinking).
  const src = path.join(OUT, "src");
  const parts = fs.readdirSync(src).filter((f) => f.endsWith(".js")).sort();
  fs.writeFileSync(path.join(OUT, "emulator.min.js"), parts.map((f) => fs.readFileSync(path.join(src, f), "utf8")).join("\n;\n"));
  fs.copyFileSync(path.join(OUT, "emulator.css"), path.join(OUT, "emulator.min.css"));

  console.log(`Done. EmulatorJS ${VERSION} is in public/ejs. Start the app with:  node server.js`);
}

main().catch((e) => {
  console.error("\nSetup failed: " + e.message);
  process.exit(1);
});

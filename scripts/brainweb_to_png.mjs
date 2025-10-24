import fs from "fs";
import zlib from "zlib";
import { PNG } from "pngjs";

const OUT_DIR = "./public/phantoms";
fs.mkdirSync(OUT_DIR, { recursive: true });

const FILES = ["t1", "t2", "pd"];

function normalize(data) {
  // Find min/max without spread operator (which causes stack overflow on large arrays)
  let min = data[0];
  let max = data[0];
  for (let i = 1; i < data.length; i++) {
    if (data[i] < min) min = data[i];
    if (data[i] > max) max = data[i];
  }
  
  const range = max - min;
  if (range === 0) return data.map(() => 0);
  
  return data.map((v) => Math.floor(((v - min) / range) * 255));
}

function slice2D(volume, nx, ny, nz, axis) {
  const mid =
    axis === "axial"
      ? Math.floor(nz / 2)
      : axis === "coronal"
      ? Math.floor(ny / 2)
      : Math.floor(nx / 2);
  const slice = [];
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      let idx;
      if (axis === "axial") idx = x + y * nx + mid * nx * ny;
      else if (axis === "coronal") idx = x + mid * nx + y * nx * nz;
      else idx = mid + x * nx + y * nx * nz;
      slice.push(volume[idx]);
    }
  }
  return slice;
}

function writePNG(filename, data, width, height) {
  const png = new PNG({ width, height });
  for (let i = 0; i < data.length; i++) {
    const v = data[i];
    const idx = i * 4;
    png.data[idx] = v;
    png.data[idx + 1] = v;
    png.data[idx + 2] = v;
    png.data[idx + 3] = 255;
  }
  png.pack().pipe(fs.createWriteStream(filename));
  console.log(`🧠 Wrote ${filename}`);
}

function readVolume(gzPath) {
  // Read and decompress the file
  const gzData = fs.readFileSync(gzPath);
  const unzipped = zlib.gunzipSync(gzData);
  
  // BrainWeb 1mm dimensions (from the website)
  const dims = { nx: 181, ny: 217, nz: 181 };
  const expectedSize = dims.nx * dims.ny * dims.nz;
  
  let volume;
  
  // Check if it's raw format (file size matches dimensions)
  if (unzipped.length === expectedSize) {
    // Raw byte format - direct mapping
    volume = new Uint8Array(unzipped);
    console.log(`   Format: Raw byte (${unzipped.length} bytes)`);
  } else if (unzipped.length === expectedSize * 2) {
    // Raw short format (12-bit)
    const shorts = new Uint16Array(unzipped.buffer, unzipped.byteOffset, expectedSize);
    volume = new Uint8Array(expectedSize);
    // Convert 12-bit to 8-bit
    for (let i = 0; i < expectedSize; i++) {
      volume[i] = Math.min(255, Math.floor(shorts[i] / 16));
    }
    console.log(`   Format: Raw short (${unzipped.length} bytes)`);
  } else {
    // MINC format - data is at the end after NetCDF header
    const dataStart = unzipped.length - expectedSize;
    if (dataStart > 0 && dataStart < unzipped.length) {
      volume = new Uint8Array(unzipped.slice(dataStart));
      console.log(`   Format: MINC (${unzipped.length} bytes, data at offset ${dataStart})`);
    } else {
      throw new Error(`Unexpected file size: ${unzipped.length} bytes (expected ~${expectedSize})`);
    }
  }
  
  return { volume, ...dims };
}

function processFile(name) {
  const gzPath = `${OUT_DIR}/${name}.mnc.gz`;
  
  if (!fs.existsSync(gzPath)) {
    console.error(`❌ ${gzPath} not found. Please download it manually from BrainWeb.`);
    return;
  }

  try {
    console.log(`Processing ${name}...`);
    const { volume, nx, ny, nz } = readVolume(gzPath);
    const norm = normalize(Array.from(volume));

    const axial = slice2D(norm, nx, ny, nz, "axial");
    const coronal = slice2D(norm, nx, ny, nz, "coronal");
    const sagittal = slice2D(norm, nx, ny, nz, "sagittal");

    writePNG(`${OUT_DIR}/brain_${name}_axial.png`, axial, nx, ny);
    writePNG(`${OUT_DIR}/brain_${name}_coronal.png`, coronal, nx, nz);
    writePNG(`${OUT_DIR}/brain_${name}_sagittal.png`, sagittal, ny, nz);
  } catch (error) {
    console.error(`❌ ${name} processing failed: ${error.message}`);
  }
}

console.log("📦 Processing BrainWeb MINC files...");
console.log("Note: Please download .mnc.gz files manually from https://brainweb.bic.mni.mcgill.ca/");
console.log(`      and place them in ${OUT_DIR}/ as t1.mnc.gz, t2.mnc.gz, pd.mnc.gz\n`);

for (const name of FILES) {
  processFile(name);
}

console.log("\n✅ BrainWeb MRI PNGs created in /public/phantoms/");


import sharp from "sharp";
import { mkdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SOURCE_DIR = path.join(ROOT, "360_images");
const OUT_DIR = path.join(ROOT, "public", "tour");

const FULL_WIDTH = 8192;
const FULL_HEIGHT = 4096;
const TILE_SIZE = 512;
const COLS = FULL_WIDTH / TILE_SIZE; // 16
const ROWS = FULL_HEIGHT / TILE_SIZE; // 8

const BASE_WIDTH = 1280;
const BASE_HEIGHT = 640;
const BASE_QUALITY = 80;
const TILE_QUALITY = 92;

const SCENES = [
  { id: "entrance", file: "360_01.png" },
  { id: "kitchen-dining", file: "360_02.png" },
  { id: "hallway", file: "360_03.png" },
  { id: "bedroom-1", file: "360_04.png" },
  { id: "bedroom-2", file: "360_05.png" },
  { id: "primary-bedroom", file: "360_06.png" },
  { id: "primary-bathroom", file: "360_07.png" },
  { id: "exterior", file: "360_08_exterior.png" },
];

async function generateScene({ id, file }) {
  const sourcePath = path.join(SOURCE_DIR, file);
  const sceneDir = path.join(OUT_DIR, id);
  const tilesDir = path.join(sceneDir, "tiles");
  await mkdir(tilesDir, { recursive: true });

  await sharp(sourcePath)
    .resize(BASE_WIDTH, BASE_HEIGHT, { fit: "fill" })
    .webp({ quality: BASE_QUALITY })
    .toFile(path.join(sceneDir, "base.webp"));

  // Decode + resize once to raw pixels; every tile then slices that buffer
  // directly instead of each re-decoding a full PNG of the resized image.
  const { data, info } = await sharp(sourcePath)
    .resize(FULL_WIDTH, FULL_HEIGHT, { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const tileJobs = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      tileJobs.push(
        sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
          .extract({
            left: col * TILE_SIZE,
            top: row * TILE_SIZE,
            width: TILE_SIZE,
            height: TILE_SIZE,
          })
          .webp({ quality: TILE_QUALITY })
          .toFile(path.join(tilesDir, `${row}_${col}.webp`))
      );
    }
  }
  await Promise.all(tileJobs);

  console.log(`✓ ${id} (${file}) → base.webp + ${ROWS * COLS} tiles`);
}

try {
  await access(SOURCE_DIR);
} catch {
  console.error(
    `\nSource directory not found: ${path.relative(ROOT, SOURCE_DIR)}/\n` +
      `It's gitignored (raw source panoramas aren't committed) — copy the 7 ` +
      `360_*.png files back into that folder before running this script.\n`
  );
  process.exit(1);
}

for (const scene of SCENES) {
  await generateScene(scene);
}

console.log(`\nDone. Output in ${path.relative(ROOT, OUT_DIR)}/`);

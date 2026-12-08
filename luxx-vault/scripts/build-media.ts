/**
 * Web versions of the site's generated media (Google Flow, 8 Dec 2026).
 *
 *   npm run media -- "C:/CLIENT FILES/LUXXE4LESS/orvane-media/source"
 *
 * The 2K originals and the 1080p film live outside the repo. This writes:
 *   public/media/<name>.webp          backdrop stills (next/image serves AVIF/WebP sizes from them)
 *   public/media/home-film-1080.mp4   the home film, no sound, fast start
 *   public/media/home-film-720.mp4    the same for phones
 *   public/media/home-film-poster.webp  its still: shown first, and instead of the film under reduced motion
 *
 * Everything here is AI-generated mood imagery: no people, no real products, no real shop.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const STILLS = [
  { name: "shop", width: 2400 },
  { name: "sell", width: 2400 },
  { name: "prices", width: 2400 },
  { name: "marketplace", width: 2400 },
  { name: "sign-in", width: 1200 },
] as const;

/** The film frame used as its poster: the diamond's brightest sparkle. */
const POSTER_AT = "00:00:04.000";

function kb(file: string) {
  return `${Math.round(statSync(file).size / 1024)} KB`;
}

async function main() {
  const src = process.argv[2];
  if (!src) throw new Error('Pass the source folder, e.g. npm run media -- "C:/CLIENT FILES/LUXXE4LESS/orvane-media/source"');
  const out = path.resolve("public/media");
  mkdirSync(out, { recursive: true });

  for (const s of STILLS) {
    const file = path.join(out, `${s.name}.webp`);
    await sharp(path.join(src, `${s.name}.jpg`)).resize({ width: s.width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(file);
    console.log(`✓ ${path.relative(".", file)}  ${kb(file)}`);
  }

  const film = path.join(src, "home-film.mp4");
  for (const [height, crf] of [[1080, 25], [720, 27]] as const) {
    const file = path.join(out, `home-film-${height}.mp4`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", film, "-an", "-vf", `scale=-2:${height}`, "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart", file]);
    console.log(`✓ ${path.relative(".", file)}  ${kb(file)}`);
  }
  const still = execFileSync("ffmpeg", ["-v", "error", "-ss", POSTER_AT, "-i", film, "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], { maxBuffer: 64 * 1024 * 1024 });
  const poster = path.join(out, "home-film-poster.webp");
  await sharp(still).webp({ quality: 80 }).toFile(poster);
  console.log(`✓ ${path.relative(".", poster)}  ${kb(poster)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

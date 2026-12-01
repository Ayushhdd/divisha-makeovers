import { readFile, copyFile, mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const originals = path.join(root, 'assets/site-images');
const publicDir = path.join(root, 'public');
const variantsDir = path.join(publicDir, 'site-images');
const { published } = JSON.parse(await readFile(path.join(originals, 'manifest.json'), 'utf8'));
const mb = bytes => (bytes / 1048576).toFixed(2);
const digest = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 16);
const regularWidths = [384, 640, 960, 1280];
const detailWidths = [...regularWidths, 1600, 1920, 2560];
const backgroundWidths = [...detailWidths, 3072, 3840];
const files = new Map();
const versions = {};

function deliveryWidths(relative) {
  const [folder] = relative.split('/');
  if (folder === 'logo') return [192, 256, 384, 512, 768, 1080];
  if (relative === 'image-hero/hero2.jpg') return [...backgroundWidths, 5120, 7680];
  if (folder.endsWith('-bg')) return backgroundWidths;
  if (['about', 'bridal-prep', 'hover', 'nails'].includes(folder) || relative === 'gallery/sgl1.jpg') {
    return detailWidths;
  }
  return regularWidths;
}

async function prepareVariants(photo, width, widths, quality) {
  const variants = {};
  for (const size of new Set(widths.map(size => Math.min(size, width)))) {
    const bytes = await photo.clone().resize({ width: size })
      .webp({ quality }).toBuffer();
    const file = `${digest(bytes)}-${size}.webp`;
    if (!files.has(file)) {
      await writeFile(path.join(variantsDir, file), bytes);
      files.set(file, bytes.length);
    }
    variants[size] = file;
  }
  return variants;
}

await mkdir(variantsDir, { recursive: true });

// Keep the original files at their public URLs and encode delivery copies directly from them.
for (const relative of published) {
  if (!/^[a-z0-9-]+\/[a-z0-9-]+\.(jpg|png|webp)$/.test(relative)) {
    throw new Error(`Invalid image manifest path: ${relative}`);
  }
  const source = path.join(originals, relative);
  const destination = path.join(publicDir, relative);
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(source, destination);
  const photo = sharp(source).autoOrient();
  const metadata = await photo.metadata();
  const rotated = [5, 6, 7, 8].includes(metadata.orientation);
  const width = rotated ? metadata.height : metadata.width;
  const height = rotated ? metadata.width : metadata.height;
  const variants = { 92: await prepareVariants(photo, width, deliveryWidths(relative), 92) };
  if (relative.startsWith('gallery/')) {
    variants[95] = await prepareVariants(photo, width, [640, 960, 1280, 2048, 2560, 3840], 95);
  }
  versions[`/${relative}`] = { width, height, variants };
}

// The panoramic hero is over 9000px wide. Crop only the portion already visible
// on portrait phones, using the same 75% horizontal anchor as the CSS. The
// intermediate crop preserves the decoded pixels for the responsive variants.
const hero = '/image-hero/hero2.jpg';
const heroMeta = versions[hero];
const cropWidth = Math.floor(heroMeta.height * 3 / 4);
const left = Math.round((heroMeta.width - cropWidth) * 0.75);
const mobileHero = '/image-hero/hero-mobile.webp';
const mobileBytes = await sharp(path.join(originals, hero.slice(1))).autoOrient()
  .extract({ left, top: 0, width: cropWidth, height: heroMeta.height })
  .webp({ lossless: true, effort: 4 }).toBuffer();
await writeFile(path.join(publicDir, mobileHero.slice(1)), mobileBytes);
versions[mobileHero] = {
  width: cropWidth,
  height: heroMeta.height,
  variants: { 92: await prepareVariants(sharp(mobileBytes), cropWidth, detailWidths, 92) },
};
const generated = path.join(root, 'src/app/generated');
await mkdir(generated, { recursive: true });
await writeFile(path.join(generated, 'image-versions.json'), `${JSON.stringify(versions, null, 2)}\n`);

for (const entry of await readdir(variantsDir, { withFileTypes: true })) {
  if (entry.isFile() && /^[a-f0-9]{16}-[0-9]+\.webp$/.test(entry.name) && !files.has(entry.name)) {
    await unlink(path.join(variantsDir, entry.name));
  }
}
const variantBytes = [...files.values()].reduce((total, bytes) => total + bytes, 0);
console.log(`Site images: ${published.length} original masters retained and ${files.size} static WebP variants prepared (${mb(variantBytes)} MiB).`);

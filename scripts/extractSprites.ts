/**
 * Extract individual sprite PNGs from sprite sheet PLISTs
 *
 * This script extracts individual sprite images from texture atlases,
 * which are used for rendering GD icons.
 *
 * Run with: npx tsx scripts/extractSprites.ts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const iconsDir = path.join(__dirname, '..', 'assets', 'icons');

interface FrameInfo {
  x: number;
  y: number;
  width: number;
  height: number;
  rotated: boolean;
}

interface ParseResult {
  frames: Record<string, FrameInfo>;
  sheetSize: [number, number];
}

/**
 * Parse plist XML to extract frame data
 */
function parsePlist(content: string): ParseResult {
  const frames: Record<string, FrameInfo> = {};

  const framesMatch = content.match(/<key>frames<\/key>\s*<dict>([\s\S]*?)<\/dict>\s*<key>metadata/);
  if (!framesMatch) return { frames, sheetSize: [0, 0] };

  const framesContent = framesMatch[1];
  const frameRegex = /<key>([^<]+\.png)<\/key>\s*<dict>([\s\S]*?)<\/dict>/g;
  let match;

  while ((match = frameRegex.exec(framesContent)) !== null) {
    const frameName = match[1];
    const frameData = match[2];

    const textureRect = parseRect(frameData, 'textureRect');
    const textureRotated = /<key>textureRotated<\/key>\s*<true/.test(frameData);

    frames[frameName] = {
      x: textureRect[0][0],
      y: textureRect[0][1],
      width: textureRect[1][0],
      height: textureRect[1][1],
      rotated: textureRotated,
    };
  }

  // Parse metadata for sheet size
  const metadataMatch = content.match(/<key>metadata<\/key>\s*<dict>([\s\S]*?)<\/dict>/);
  let sheetSize: [number, number] = [0, 0];
  if (metadataMatch) {
    const sizeMatch = metadataMatch[1].match(/<key>size<\/key>\s*<string>\{(\d+),\s*(\d+)\}/);
    if (sizeMatch) {
      sheetSize = [parseInt(sizeMatch[1], 10), parseInt(sizeMatch[2], 10)];
    }
  }

  return { frames, sheetSize };
}

function parseRect(data: string, key: string): [[number, number], [number, number]] {
  const match = data.match(
    new RegExp(`<key>${key}<\\/key>\\s*<string>\\{\\{([^}]+)\\},\\{([^}]+)\\}\\}<\\/string>`)
  );
  if (!match) return [[0, 0], [0, 0]];
  const pos = match[1].split(',').map((s) => parseFloat(s.trim()));
  const size = match[2].split(',').map((s) => parseFloat(s.trim()));
  return [
    [pos[0] || 0, pos[1] || 0],
    [size[0] || 0, size[1] || 0],
  ];
}

async function main(): Promise<void> {
  // We need sharp to extract sprites - check if available
  let sharp: typeof import('sharp');
  try {
    sharp = (await import('sharp')).default;
  } catch {
    console.error('This script requires the "sharp" package.');
    console.error('Install it with: npm install sharp');
    process.exit(1);
  }

  const plistFiles = fs
    .readdirSync(iconsDir)
    .filter((f) => f.endsWith('.plist') && !f.includes('-hd') && !f.includes('-uhd'));

  console.log(`Found ${plistFiles.length} plist files to process`);

  let extracted = 0;
  let skipped = 0;

  for (const plistFile of plistFiles) {
    const baseName = plistFile.replace('.plist', '');
    const pngFile = baseName + '.png';
    const plistPath = path.join(iconsDir, plistFile);
    const pngPath = path.join(iconsDir, pngFile);

    if (!fs.existsSync(pngPath)) {
      console.warn(`Missing PNG for ${plistFile}`);
      continue;
    }

    const plistContent = fs.readFileSync(plistPath, 'utf8');
    const { frames } = parsePlist(plistContent);

    for (const [frameName, frameData] of Object.entries(frames)) {
      const outputFilePath = path.join(iconsDir, frameName);

      // Skip if already exists
      if (fs.existsSync(outputFilePath)) {
        skipped++;
        continue;
      }

      try {
        const { x, y, width, height, rotated } = frameData;

        let extract = sharp(pngPath).extract({
          left: Math.round(x),
          top: Math.round(y),
          width: Math.round(width),
          height: Math.round(height),
        });

        if (rotated) {
          extract = extract.rotate(90);
        }

        await extract.toFile(outputFilePath);
        extracted++;
      } catch (err) {
        console.error(`Failed to extract ${frameName}: ${(err as Error).message}`);
      }
    }
  }

  console.log(`Extracted ${extracted} sprites, skipped ${skipped} existing`);
}

main().catch(console.error);

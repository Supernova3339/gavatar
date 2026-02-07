/**
 * Parse all .plist files in assets/icons and generate gameSheet.json
 *
 * The gameSheet.json format needed by IconLayer:
 * {
 *   "sprite_name.png": {
 *     "spriteOffset": [x, y],
 *     "spriteSize": [width, height]
 *   }
 * }
 *
 * spriteOffset is used to position layers correctly when compositing.
 * spriteSize is the original sprite dimensions.
 *
 * IMPORTANT: We use 1x (standard) plist values scaled by 4x to match
 * the sacredtexts format used by GDBrowser. The positionMultiplier in
 * Icon.ts expects values scaled this way.
 *
 * Run with: npx tsx scripts/generateGameSheet.ts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const iconsDir = path.join(__dirname, '..', 'assets', 'icons');
const outputPath = path.join(__dirname, '..', 'src', 'data', 'gameSheet.json');

// Scale factor: 1x plist values * 4 = values matching sacredtexts format
const SCALE_FACTOR = 4;

interface FrameData {
  spriteOffset: [number, number];
  spriteSize: [number, number];
}

/**
 * Parse a plist XML string and extract frame data
 * Only extracts spriteOffset and spriteSize (what IconLayer needs)
 */
function parsePlist(content: string): Record<string, FrameData> {
  const frames: Record<string, FrameData> = {};

  // Extract frames dict content
  const framesMatch = content.match(/<key>frames<\/key>\s*<dict>([\s\S]*?)<\/dict>\s*<key>metadata/);
  if (!framesMatch) return frames;

  const framesContent = framesMatch[1];

  // Split by frame keys
  const frameRegex = /<key>([^<]+\.png)<\/key>\s*<dict>([\s\S]*?)<\/dict>/g;
  let match;

  while ((match = frameRegex.exec(framesContent)) !== null) {
    const frameName = match[1];
    const frameData = match[2];

    // Parse only the fields we need for IconLayer positioning
    const spriteOffset = parsePoint(frameData, 'spriteOffset');
    const spriteSize = parsePoint(frameData, 'spriteSize');

    // Scale values by 4x to match sacredtexts format
    frames[frameName] = {
      spriteOffset: [spriteOffset[0] * SCALE_FACTOR, spriteOffset[1] * SCALE_FACTOR],
      spriteSize: [spriteSize[0] * SCALE_FACTOR, spriteSize[1] * SCALE_FACTOR],
    };
  }

  return frames;
}

function parsePoint(data: string, key: string): [number, number] {
  const match = data.match(new RegExp(`<key>${key}<\\/key>\\s*<string>\\{([^}]+)\\}<\\/string>`));
  if (!match) return [0, 0];
  const parts = match[1].split(',').map((s) => parseFloat(s.trim()));
  return [parts[0] || 0, parts[1] || 0];
}

async function main(): Promise<void> {
  console.log('Scanning plist files in', iconsDir);

  // Use standard 1x plist files (not -hd or -uhd)
  // The 1x values are then scaled by 4 to match the sacredtexts format
  const allFiles = fs.readdirSync(iconsDir).filter((f) => f.endsWith('.plist'));

  // Filter for standard 1x plists only (no -hd or -uhd suffix)
  const standardFiles = allFiles.filter((f) => !f.includes('-hd') && !f.includes('-uhd'));

  console.log(`Found ${standardFiles.length} standard (1x) plist files`);
  console.log(`Will scale values by ${SCALE_FACTOR}x to match sacredtexts format`);

  const gameSheet: Record<string, FrameData> = {};
  let frameCount = 0;

  for (const file of standardFiles) {
    const filePath = path.join(iconsDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    const frames = parsePlist(content);

    for (const [name, data] of Object.entries(frames)) {
      gameSheet[name] = data;
      frameCount++;
    }
  }

  console.log(`Extracted ${frameCount} frames from ${standardFiles.length} plist files`);

  // Sort keys for consistent output
  const sortedSheet: Record<string, FrameData> = {};
  Object.keys(gameSheet)
    .sort()
    .forEach((key) => {
      sortedSheet[key] = gameSheet[key];
    });

  fs.writeFileSync(outputPath, JSON.stringify(sortedSheet, null, 2));
  console.log(`Wrote gameSheet.json to ${outputPath}`);

  // Print some stats
  const forms: Record<string, number> = {};
  for (const key of Object.keys(sortedSheet)) {
    const match = key.match(/^([a-z_]+)_\d+/);
    if (match) {
      forms[match[1]] = (forms[match[1]] || 0) + 1;
    }
  }
  console.log('\nFrames by form:');
  for (const [form, count] of Object.entries(forms).sort()) {
    console.log(`  ${form}: ${count}`);
  }
}

main().catch(console.error);

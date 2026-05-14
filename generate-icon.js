import pngToIco from 'png-to-ico';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputPath = path.join(__dirname, 'public', 'logo.png');
const outputPath = path.join(__dirname, 'public', 'icon.ico');

const buf = await pngToIco(inputPath);
fs.writeFileSync(outputPath, buf);
console.log('✅ Created icon.ico from logo.png');

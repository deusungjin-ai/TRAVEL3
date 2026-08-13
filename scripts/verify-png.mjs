import fs from 'fs';
import path from 'path';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

function getAllPngFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;

  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllPngFiles(fullPath, arrayOfFiles);
    } else if (file.toLowerCase().endsWith('.png')) {
      arrayOfFiles.push(fullPath);
    }
  }

  return arrayOfFiles;
}

const targetDirs = [
  path.resolve(process.cwd(), 'assets'),
  path.resolve(process.cwd(), 'public'),
  path.resolve(process.cwd(), 'android/app/src/main/res'),
];

let totalChecked = 0;
let totalPassed = 0;
let totalFailed = 0;
const failedFiles = [];

console.log('--- Checking PNG Signatures ---');

for (const dir of targetDirs) {
  const pngFiles = getAllPngFiles(dir);
  for (const filePath of pngFiles) {
    totalChecked++;
    try {
      const fd = fs.openSync(filePath, 'r');
      const buf = Buffer.alloc(8);
      fs.readSync(fd, buf, 0, 8, 0);
      fs.closeSync(fd);

      if (buf.equals(PNG_SIGNATURE)) {
        totalPassed++;
      } else {
        totalFailed++;
        failedFiles.push({
          path: filePath,
          hex: buf.toString('hex'),
        });
      }
    } catch (err) {
      totalFailed++;
      failedFiles.push({
        path: filePath,
        hex: 'READ_ERROR: ' + err.message,
      });
    }
  }
}

console.log(`Total PNG files scanned: ${totalChecked}`);
console.log(`Passed: ${totalPassed}`);
console.log(`Failed: ${totalFailed}`);

if (totalFailed > 0) {
  console.error('\n❌ Invalid PNG files detected:');
  for (const fail of failedFiles) {
    console.error(`  - ${fail.path} (Header: ${fail.hex})`);
  }
  process.exit(1);
} else {
  console.log('\n✅ All PNG files have valid PNG signature (89 50 4E 47 0D 0A 1A 0A).');
  process.exit(0);
}

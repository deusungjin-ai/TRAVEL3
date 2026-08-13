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

console.log('=== VERIFYING BUILD ENVIRONMENT & RESOURCES ===\n');

// 1. Verify PNG Signatures
const targetDirs = [
  path.resolve(process.cwd(), 'assets'),
  path.resolve(process.cwd(), 'public'),
  path.resolve(process.cwd(), 'android/app/src/main/res'),
];

let totalChecked = 0;
let totalPassed = 0;
let totalFailed = 0;
const failedFiles = [];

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
        failedFiles.push({ path: filePath, hex: buf.toString('hex') });
      }
    } catch (err) {
      totalFailed++;
      failedFiles.push({ path: filePath, hex: 'READ_ERROR: ' + err.message });
    }
  }
}

console.log(`1. PNG Signature Audit:`);
console.log(`   - Total Scanned: ${totalChecked}`);
console.log(`   - Passed: ${totalPassed}`);
console.log(`   - Failed: ${totalFailed}`);

if (totalFailed > 0) {
  console.error('\n❌ PNG Signature Verification Failed!');
  for (const fail of failedFiles) {
    console.error(`   - ${fail.path} (Hex: ${fail.hex})`);
  }
  process.exit(1);
} else {
  console.log('   ✅ All PNG files have valid 8-byte PNG signatures.\n');
}

// 2. Verify Capacitor Android Dependency Presence
console.log('2. Capacitor Android Module Audit:');
const capAndroidPath = path.resolve('/node_modules/@capacitor/android/capacitor/build.gradle');
if (fs.existsSync(capAndroidPath)) {
  console.log(`   ✅ @capacitor/android build.gradle exists at: ${capAndroidPath}\n`);
} else {
  console.log(`   ⚠️ Note: Node module path check for @capacitor/android build.gradle (${capAndroidPath})`);
  console.log(`   Make sure "npm install" or "npx cap sync" has been run.\n`);
}

// 3. Verify Capacitor Config & WebDir Output
console.log('3. Capacitor Configuration Audit:');
const capConfigPath = path.resolve('/capacitor.config.json');
if (fs.existsSync(capConfigPath)) {
  const capConfig = JSON.parse(fs.readFileSync(capConfigPath, 'utf8'));
  console.log(`   - App ID: ${capConfig.appId}`);
  console.log(`   - App Name: ${capConfig.appName}`);
  console.log(`   - Web Directory: ${capConfig.webDir}`);
  console.log('   ✅ capacitor.config.json valid.\n');
}

// 4. Verify ProGuard Rules
console.log('4. ProGuard Rules Audit:');
const proguardPath = path.resolve('/android/app/proguard-rules.pro');
if (fs.existsSync(proguardPath)) {
  const proguardContent = fs.readFileSync(proguardPath, 'utf8');
  if (proguardContent.includes('com.getcapacitor')) {
    console.log('   ✅ ProGuard rules for Capacitor detected.\n');
  } else {
    console.error('   ❌ Capacitor ProGuard rules missing!\n');
    process.exit(1);
  }
}

console.log('=== ALL BUILD CHECKS PASSED SUCCESSFULLY ===');

// Build script for 3D Model Exporter extension
// Creates distribution ZIP with only necessary files

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

// Files to include in the distribution ZIP
const INCLUDE_FILES = [
  'manifest.json',
  'background.js',
  'hooks.js',
  'content.js',
  'inject.js',
  'popup.html',
  'popup.js',
  'icons/icon16.png',
  'icons/icon48.png',
  'icons/icon128.png',
  'lib/GLTFExporter.js',
  'lib/OBJExporter.js',
  'lib/three.module.min.js'
];

// Optional: Include LICENSE in ZIP
const OPTIONAL_FILES = [
  'LICENSE'
];

async function build() {
  console.log('🔨 Building 3D Model Exporter Extension...\n');

  // Read version from manifest
  const manifestPath = path.join(__dirname, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const version = manifest.version;

  console.log(`📦 Version: ${version}`);

  // Create dist directory
  const distDir = path.join(__dirname, 'dist');
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir);
    console.log('✓ Created dist/ directory');
  }

  // Output ZIP filename
  const zipFilename = `3d-model-exporter-v${version}.zip`;
  const zipPath = path.join(distDir, zipFilename);

  // Remove old ZIP if exists
  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
    console.log(`✓ Removed old ${zipFilename}`);
  }

  // Verify all required files exist
  console.log('\n📋 Checking required files...');
  let allFilesExist = true;
  
  for (const file of INCLUDE_FILES) {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`  ✓ ${file}`);
    } else {
      console.log(`  ✗ ${file} - MISSING!`);
      allFilesExist = false;
    }
  }

  if (!allFilesExist) {
    console.error('\n❌ Some required files are missing. Build aborted.');
    process.exit(1);
  }

  // Build file list for ZIP
  const filesToZip = [...INCLUDE_FILES];
  
  // Add optional files if they exist
  for (const file of OPTIONAL_FILES) {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      filesToZip.push(file);
      console.log(`  ✓ ${file} (optional)`);
    }
  }

  // Create ZIP using PowerShell (Windows)
  console.log('\n📦 Creating ZIP archive...');
  
  try {
    // Create a PowerShell script file
    const psScriptPath = path.join(__dirname, 'create-zip.ps1');
    const psScript = `
param($zipPath, $sourceDir)

Add-Type -Assembly System.IO.Compression.FileSystem

$files = @(
  'manifest.json',
  'background.js',
  'hooks.js',
  'content.js',
  'inject.js',
  'popup.html',
  'popup.js',
  'icons/icon16.png',
  'icons/icon48.png',
  'icons/icon128.png',
  'lib/GLTFExporter.js',
  'lib/OBJExporter.js',
  'lib/three.module.min.js',
  'LICENSE'
)

$zip = [System.IO.Compression.ZipFile]::Open($zipPath, 'Create')

foreach ($file in $files) {
  $fullPath = Join-Path $sourceDir $file
  if (Test-Path $fullPath) {
    $entryName = $file.Replace('\\\\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $fullPath, $entryName) | Out-Null
    Write-Host "Added: $file"
  }
}

$zip.Dispose()
Write-Host "ZIP created successfully"
`;

    fs.writeFileSync(psScriptPath, psScript);
    
    await execAsync(`powershell -ExecutionPolicy Bypass -File "${psScriptPath}" -zipPath "${zipPath}" -sourceDir "${__dirname}"`, {
      windowsHide: true
    });
    
    // Clean up script
    fs.unlinkSync(psScriptPath);

    // Verify ZIP was created
    if (fs.existsSync(zipPath)) {
      const stats = fs.statSync(zipPath);
      const sizeKB = (stats.size / 1024).toFixed(2);
      
      console.log(`\n✓ ZIP created successfully: ${zipFilename}`);
      console.log(`✓ Size: ${sizeKB} KB`);
      console.log(`✓ Location: dist/${zipFilename}`);
      
      console.log('\n✅ Build completed successfully!');
      console.log('\n📤 Next steps:');
      console.log('   • Upload to Chrome Web Store');
      console.log('   • Create GitHub Release');
      console.log('   • Share with users');
    } else {
      throw new Error('ZIP file was not created');
    }

  } catch (error) {
    console.error('\n❌ Build failed:', error.message);
    process.exit(1);
  }
}

// Run build
build().catch(error => {
  console.error('Build error:', error);
  process.exit(1);
});

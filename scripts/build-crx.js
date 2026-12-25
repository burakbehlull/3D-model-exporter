// Build CRX (Chrome Extension Package)
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function buildCRX(sourceDir, outputPath, privateKeyPath) {
  console.log('📦 Building CRX package...');
  console.log(`   Source: ${sourceDir}`);
  console.log(`   Output: ${outputPath}`);
  
  // Check if chrome is available
  const chromePaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser'
  ];
  
  let chromePath = null;
  for (const p of chromePaths) {
    if (fs.existsSync(p)) {
      chromePath = p;
      break;
    }
  }
  
  if (!chromePath) {
    console.error('❌ Chrome executable not found');
    console.error('⚠️  Skipping CRX build - will only create ZIP');
    return false;
  }
  
  console.log(`✓ Found Chrome: ${chromePath}`);
  
  try {
    // Create private key if it doesn't exist
    if (!fs.existsSync(privateKeyPath)) {
      console.log('🔑 Generating private key...');
      // Chrome will generate key automatically on first pack
    } else {
      console.log('🔑 Using existing private key');
    }
    
    // Pack extension
    const command = `"${chromePath}" --pack-extension="${sourceDir}" --pack-extension-key="${privateKeyPath}"`;
    
    console.log('📦 Packing extension...');
    execSync(command, { stdio: 'inherit' });
    
    // Chrome creates .crx in parent directory with .crx extension
    const generatedCrx = sourceDir + '.crx';
    
    if (fs.existsSync(generatedCrx)) {
      // Move to desired location
      fs.renameSync(generatedCrx, outputPath);
      console.log(`✓ CRX created: ${outputPath}`);
      return true;
    } else {
      console.error('❌ CRX file was not generated');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Failed to build CRX:', error.message);
    console.error('⚠️  Will continue with ZIP only');
    return false;
  }
}

// Main execution
if (require.main === module) {
  const sourceDir = process.argv[2] || path.join(__dirname, '..');
  const outputPath = process.argv[3] || path.join(__dirname, '..', 'dist', '3D-Model-Exporter.crx');
  const keyPath = process.argv[4] || path.join(__dirname, '..', 'extension.pem');
  
  buildCRX(sourceDir, outputPath, keyPath);
}

module.exports = { buildCRX };

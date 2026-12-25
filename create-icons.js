// Simple script to create basic icon files
// Run with: node create-icons.js

const fs = require('fs');
const path = require('path');

// Create a simple PNG data URL for icons
function createSimpleIcon(size) {
  // This creates a minimal valid PNG file
  // For production, use proper image generation or design tools
  
  // Create SVG first, then convert
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad)" rx="${size * 0.1}"/>
      <g stroke="white" stroke-width="${size * 0.05}" fill="none">
        <rect x="${size * 0.25}" y="${size * 0.3}" width="${size * 0.3}" height="${size * 0.3}" />
        <rect x="${size * 0.35}" y="${size * 0.2}" width="${size * 0.3}" height="${size * 0.3}" />
        <line x1="${size * 0.25}" y1="${size * 0.3}" x2="${size * 0.35}" y2="${size * 0.2}" />
        <line x1="${size * 0.55}" y1="${size * 0.3}" x2="${size * 0.65}" y2="${size * 0.2}" />
        <line x1="${size * 0.55}" y1="${size * 0.6}" x2="${size * 0.65}" y2="${size * 0.5}" />
        <line x1="${size * 0.25}" y1="${size * 0.6}" x2="${size * 0.35}" y2="${size * 0.5}" />
      </g>
    </svg>
  `;
  
  return svg;
}

// Create basic placeholder icons
const sizes = [16, 48, 128];

console.log('Creating placeholder icons...');
console.log('Note: These are SVG placeholders. For production, use proper PNG icons.');
console.log('You can:');
console.log('1. Open icons/create-icons.html in a browser and save the canvas images');
console.log('2. Use an online SVG to PNG converter');
console.log('3. Design custom icons in an image editor\n');

sizes.forEach(size => {
  const svg = createSimpleIcon(size);
  const filename = path.join(__dirname, 'icons', `icon${size}.svg`);
  fs.writeFileSync(filename, svg);
  console.log(`Created: ${filename}`);
});

// Create minimal PNG files (1x1 transparent pixel as placeholder)
// These will work but should be replaced with proper icons
const minimalPNG = Buffer.from([
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
  0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 0x89, 0x00, 0x00, 0x00,
  0x0A, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49,
  0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
]);

sizes.forEach(size => {
  const filename = path.join(__dirname, 'icons', `icon${size}.png`);
  fs.writeFileSync(filename, minimalPNG);
  console.log(`Created minimal PNG: ${filename}`);
});

console.log('\n✓ Icon files created!');
console.log('\nTo create better icons:');
console.log('1. Open icons/create-icons.html in your browser');
console.log('2. Right-click each canvas and "Save image as..."');
console.log('3. Save as icon16.png, icon48.png, and icon128.png in the icons folder');

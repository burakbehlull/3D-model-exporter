// Generate release notes from git commits
const { execSync } = require('child_process');
const fs = require('fs');

function exec(command) {
  return execSync(command, { encoding: 'utf-8' }).trim();
}

function generateReleaseNotes(currentTag, previousTag) {
  console.log(`📝 Generating release notes for ${currentTag}...`);
  
  // Get version and date
  const version = currentTag.replace('v', '');
  const date = new Date().toISOString().split('T')[0].replace(/-/g, '.');
  
  // Get commit range
  let commitRange;
  if (previousTag) {
    commitRange = `${previousTag}..${currentTag}`;
    console.log(`📊 Collecting commits from ${previousTag} to ${currentTag}`);
  } else {
    // First release - get all commits
    commitRange = currentTag;
    console.log(`📊 Collecting all commits up to ${currentTag}`);
  }
  
  // Get commits
  let commits;
  try {
    commits = exec(`git log ${commitRange} --pretty=format:"%s|%h|%an" --no-merges`).split('\n');
  } catch (e) {
    console.error('⚠️  Could not get commits, using empty list');
    commits = [];
  }
  
  // Categorize commits
  const categories = {
    features: [],
    fixes: [],
    docs: [],
    improvements: [],
    performance: [],
    refactor: [],
    tests: [],
    chore: [],
    other: []
  };
  
  commits.forEach(commit => {
    if (!commit) return;
    
    const [message, hash, author] = commit.split('|');
    const lowerMessage = message.toLowerCase();
    
    const commitObj = { message, hash, author };
    
    if (lowerMessage.startsWith('feat:') || lowerMessage.startsWith('feature:')) {
      categories.features.push(commitObj);
    } else if (lowerMessage.startsWith('fix:')) {
      categories.fixes.push(commitObj);
    } else if (lowerMessage.startsWith('docs:') || lowerMessage.startsWith('doc:')) {
      categories.docs.push(commitObj);
    } else if (lowerMessage.startsWith('style:') || lowerMessage.startsWith('ui:')) {
      categories.improvements.push(commitObj);
    } else if (lowerMessage.startsWith('perf:') || lowerMessage.startsWith('performance:')) {
      categories.performance.push(commitObj);
    } else if (lowerMessage.startsWith('refactor:')) {
      categories.refactor.push(commitObj);
    } else if (lowerMessage.startsWith('test:')) {
      categories.tests.push(commitObj);
    } else if (lowerMessage.startsWith('chore:')) {
      categories.chore.push(commitObj);
    } else {
      categories.other.push(commitObj);
    }
  });
  
  // Build release notes
  let notes = `## 🎉 3D Model Exporter ${version}\n\n`;
  notes += `**Release Date:** ${date}\n\n`;
  
  // Download section
  notes += `### 📦 Downloads\n\n`;
  notes += `- **[3D-Model-Exporter.zip](../../releases/download/${currentTag}/3D-Model-Exporter.zip)** - Unpacked extension\n`;
  notes += `- **[3D-Model-Exporter.crx](../../releases/download/${currentTag}/3D-Model-Exporter.crx)** - Packed extension\n\n`;
  
  // Changes section
  if (previousTag) {
    notes += `### ✨ Changes Since ${previousTag}\n\n`;
  } else {
    notes += `### ✨ Initial Release\n\n`;
  }
  
  // Features
  if (categories.features.length > 0) {
    notes += `#### 🚀 New Features\n\n`;
    categories.features.forEach(c => {
      const msg = c.message.replace(/^feat:\s*/i, '').replace(/^feature:\s*/i, '');
      notes += `- ✨ ${msg} (\`${c.hash}\`)\n`;
    });
    notes += `\n`;
  }
  
  // Bug Fixes
  if (categories.fixes.length > 0) {
    notes += `#### 🐛 Bug Fixes\n\n`;
    categories.fixes.forEach(c => {
      const msg = c.message.replace(/^fix:\s*/i, '');
      notes += `- 🔧 ${msg} (\`${c.hash}\`)\n`;
    });
    notes += `\n`;
  }
  
  // Performance
  if (categories.performance.length > 0) {
    notes += `#### ⚡ Performance Improvements\n\n`;
    categories.performance.forEach(c => {
      const msg = c.message.replace(/^perf:\s*/i, '').replace(/^performance:\s*/i, '');
      notes += `- ⚡ ${msg} (\`${c.hash}\`)\n`;
    });
    notes += `\n`;
  }
  
  // UI/Style Improvements
  if (categories.improvements.length > 0) {
    notes += `#### 🎨 UI/UX Improvements\n\n`;
    categories.improvements.forEach(c => {
      const msg = c.message.replace(/^style:\s*/i, '').replace(/^ui:\s*/i, '');
      notes += `- 🎨 ${msg} (\`${c.hash}\`)\n`;
    });
    notes += `\n`;
  }
  
  // Documentation
  if (categories.docs.length > 0) {
    notes += `#### 📚 Documentation\n\n`;
    categories.docs.forEach(c => {
      const msg = c.message.replace(/^docs?:\s*/i, '');
      notes += `- 📖 ${msg} (\`${c.hash}\`)\n`;
    });
    notes += `\n`;
  }
  
  // Code Quality
  if (categories.refactor.length > 0) {
    notes += `#### 🔨 Code Quality\n\n`;
    categories.refactor.forEach(c => {
      const msg = c.message.replace(/^refactor:\s*/i, '');
      notes += `- 🔨 ${msg} (\`${c.hash}\`)\n`;
    });
    notes += `\n`;
  }
  
  // Tests
  if (categories.tests.length > 0) {
    notes += `#### 🧪 Tests\n\n`;
    categories.tests.forEach(c => {
      const msg = c.message.replace(/^test:\s*/i, '');
      notes += `- 🧪 ${msg} (\`${c.hash}\`)\n`;
    });
    notes += `\n`;
  }
  
  // Other commits
  if (categories.other.length > 0 || categories.chore.length > 0) {
    notes += `#### 🔧 Other Changes\n\n`;
    [...categories.chore, ...categories.other].forEach(c => {
      const msg = c.message.replace(/^chore:\s*/i, '');
      notes += `- ${msg} (\`${c.hash}\`)\n`;
    });
    notes += `\n`;
  }
  
  // Installation instructions
  notes += `---\n\n`;
  notes += `### 🔧 Installation\n\n`;
  notes += `#### Method 1: Unpacked Extension (ZIP)\n`;
  notes += `1. Download \`3D-Model-Exporter.zip\`\n`;
  notes += `2. Extract the files to a folder\n`;
  notes += `3. Open Chrome and navigate to \`chrome://extensions/\`\n`;
  notes += `4. Enable "Developer mode" (toggle in top-right)\n`;
  notes += `5. Click "Load unpacked"\n`;
  notes += `6. Select the extracted folder\n\n`;
  
  notes += `#### Method 2: Packed Extension (CRX)\n`;
  notes += `1. Download \`3D-Model-Exporter.crx\`\n`;
  notes += `2. Open Chrome and navigate to \`chrome://extensions/\`\n`;
  notes += `3. Enable "Developer mode"\n`;
  notes += `4. Drag and drop the .crx file onto the extensions page\n\n`;
  
  // Links
  notes += `---\n\n`;
  notes += `### 📖 Documentation\n\n`;
  notes += `- [README](../../README.md) - Full documentation\n`;
  notes += `- [Quick Start](../../QUICKSTART.md) - Get started in 5 minutes\n`;
  notes += `- [Installation Guide](../../INSTALLATION.md) - Detailed installation instructions\n\n`;
  
  // Changelog link
  if (previousTag) {
    notes += `### 📋 Full Changelog\n\n`;
    notes += `**[View all changes](../../compare/${previousTag}...${currentTag})**\n\n`;
  }
  
  // Footer
  notes += `---\n\n`;
  notes += `🎉 **Thank you for using 3D Model Exporter!**\n\n`;
  notes += `Found a bug? [Report it here](../../issues)\n`;
  notes += `Have a suggestion? [Open a discussion](../../discussions)\n`;
  
  return notes;
}

// Main execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const currentTag = args[0] || process.env.CURRENT_TAG;
  const previousTag = args[1] || process.env.PREVIOUS_TAG || null;
  
  if (!currentTag) {
    console.error('❌ Error: Current tag is required');
    console.error('Usage: node generate-release-notes.js <current-tag> [previous-tag]');
    process.exit(1);
  }
  
  const notes = generateReleaseNotes(currentTag, previousTag);
  
  // Output to file and stdout
  const outputFile = 'release-notes.md';
  fs.writeFileSync(outputFile, notes);
  
  console.log('\n✅ Release notes generated successfully!\n');
  console.log('📄 Output file:', outputFile);
  console.log('\n' + '='.repeat(60) + '\n');
  console.log(notes);
}

module.exports = { generateReleaseNotes };

# 3D Model Exporter Chrome Extension - v0.1.1 🚀

A powerful Chrome Extension (Manifest V3) that detects and exports 3D models from Three.js and WebGL canvases, **including React Three Fiber, nested structures, Shadow DOM, and obfuscated implementations**.

## ✨ NEW in v0.1.1

### 🔧 CRITICAL FIX - Script Loading Issue SOLVED:
- ✅ **Fixed manifest.json** - Added missing `content_scripts` configuration
- ✅ **inject.js now auto-loads** - Runs in MAIN world via manifest
- ✅ **Proper MV3 architecture** - Following [successful extension patterns](https://github.com/dvscode/3D-Model-Extractor)
- ✅ **Fixed "Scan timeout" error** - Scripts now actually run!

### 📊 What Was Wrong:
**Problem:** No `content_scripts` in manifest.json meant inject.js NEVER loaded!
- content.js tried manual injection (doesn't work in MV3)
- inject.js needs `world: "MAIN"` to access page's Three.js
- Result: Timeout errors, nothing detected

**Solution:** Proper manifest.json configuration:
```json
"content_scripts": [
  {
    "js": ["inject.js"],
    "world": "MAIN",           // Page context
    "run_at": "document_start"
  },
  {
    "js": ["content.js"],
    "world": "ISOLATED",       // Extension context
    "run_at": "document_idle"
  }
]
```

**Result:** Scripts now load correctly! 🎯

---

## ✨ Features from v0.0.6

### 🎯 Major Enhancements:
- ✅ **Nested Canvas Detection** - Shadow DOM, iframes, Web Components
- ✅ **Advanced Scene Finding** - 5 detection methods including React/Vue/Angular
- ✅ **Anti-Protection Bypass** - Debugger blocking, timing detection prevention
- ✅ **Enhanced Network Capture** - Direct download like Tripo.ai
- ✅ **Multi-Framework Support** - React Fiber, Vue 2/3, Angular component trees
- ✅ **Extended Format Support** - GLB, GLTF, OBJ, FBX, DAE, STL, PLY, 3DS

### 🎮 Optimized For:
- **Meshy.ai** ⭐ - Nested canvas + React components
- **Tripo.ai** ⭐ - Direct network capture  
- **Sketchfab** - Iframe embeds
- **Custom Three.js apps** - Multi-method detection

---

## ✨ Core Features

- 🔍 **Automatic Detection** - Scans pages for Three.js scenes and WebGL canvases
- 📦 **Multiple Export Formats** - Supports GLB (binary glTF), GLTF (JSON), and OBJ formats
- 🎯 **Smart Model Capture** - Intercepts and captures loaded 3D model files (.glb, .gltf, .obj)
- 🔒 **Privacy-Focused** - Minimal permissions, no data collection
- 🚀 **Manifest V3** - Uses the latest Chrome Extension standards
- ⚡ **Non-Invasive** - Hooks into existing Three.js without modifying page behavior

## 🛠️ Technical Architecture

### Manifest V3 Components

- **manifest.json** - Extension configuration with minimal permissions (`activeTab`, `scripting`, `downloads`)
- **popup.html/js** - User interface showing detected canvases, scenes, and export controls
- **content.js** - Bridge script running in isolated world, communicates via custom events
- **inject.js** - Injected into MAIN world with access to page's Three.js instance
- **lib/** - Three.js exporters (GLTFExporter, OBJExporter)

### How It Works

1. **Detection Phase**:
   - Content script injects `inject.js` into the page's MAIN world
   - Hooks into `fetch()` and `XMLHttpRequest` to capture loaded model files
   - Searches for Three.js scenes in global scope and common variable names

2. **Scanning Phase**:
   - User clicks "Scan Page" in popup
   - Popup → Content Script → Inject Script communication via custom events
   - Inject script traverses detected scenes and counts meshes

3. **Export Phase**:
   - User selects format (GLB/GLTF/OBJ) and target scene/model
   - Dynamically loads appropriate exporter (GLTFExporter or OBJExporter)
   - Exports Three.js scene or provides captured model blob
   - Downloads file via Chrome Downloads API

## 📋 Requirements

- Google Chrome or Chromium-based browser (Edge, Brave, etc.)
- Chrome version 88+ (Manifest V3 support)
- Target websites using Three.js or serving 3D model files

## 🚀 Installation Instructions

### Step 1: Prepare the Extension

1. **Download or clone this repository**:
   ```bash
   git clone https://github.com/yourusername/meshgrab.git
   cd meshgrab
   ```

2. **Verify file structure**:
   ```
   web-model-exporter/
   ├── manifest.json
   ├── popup.html
   ├── popup.js
   ├── content.js
   ├── inject.js
   ├── lib/
   │   ├── GLTFExporter.js
   │   ├── OBJExporter.js
   │   └── three.module.min.js
   ├── icons/
   │   ├── icon16.png
   │   ├── icon48.png
   │   └── icon128.png
   └── README.md
   ```

3. **(Optional) Generate better icons**:
   - Open `icons/create-icons.html` in your browser
   - Right-click each canvas and "Save image as..."
   - Save as `icon16.png`, `icon48.png`, `icon128.png` in the `icons/` folder

### Step 2: Load Extension in Chrome

1. **Open Chrome Extensions Page**:
   - Navigate to `chrome://extensions/`
   - Or use menu: ⋮ → Extensions → Manage Extensions

2. **Enable Developer Mode**:
   - Toggle the "Developer mode" switch in the top-right corner

3. **Load Unpacked Extension**:
   - Click "Load unpacked" button
   - Navigate to the `web-model-exporter` folder
   - Click "Select Folder"

4. **Verify Installation**:
   - You should see "MeshGrab" appear in your extensions list
   - The extension icon should appear in your Chrome toolbar
   - Status should show "Enabled"

### Step 3: Pin the Extension (Optional)

1. Click the puzzle piece icon in Chrome toolbar
2. Find "MeshGrab" in the list
3. Click the pin icon to keep it visible

## 📖 Usage Guide

### Basic Usage

1. **Navigate to a page with 3D content**:
   - Examples: Three.js examples, Sketchfab embeds, 3D product viewers
   - Test sites:
     - https://threejs.org/examples/
     - https://bruno-simon.com/
     - Any site with WebGL 3D graphics

2. **Open MeshGrab**:
   - Click the MeshGrab icon in your toolbar
   - The popup will automatically scan the page

3. **Review Detected Content**:
   - **Canvas Elements** - Total `<canvas>` tags found
   - **Three.js Scenes** - Detected THREE.Scene instances
   - **Total Meshes** - Count of mesh objects in scenes
   - **Loaded Models** - Captured .glb/.gltf files from network requests

4. **Export a Model**:
   - Select export format (GLB, GLTF, or OBJ)
   - Choose target from dropdown
   - Click "📦 Export Model"
   - Choose save location in the download dialog

### Export Format Guide

| Format | Description | Best For |
|--------|-------------|----------|
| **GLB** | Binary glTF, single file | General use, most compatible, includes textures |
| **GLTF** | JSON glTF, human-readable | Debugging, inspection, text editing |
| **OBJ** | Wavefront OBJ, geometry only | Basic geometry, legacy software, no materials |

### Troubleshooting

#### "No Three.js scenes detected"

- **Cause**: Page doesn't use Three.js or uses a different WebGL framework
- **Solution**: The extension only works with Three.js-based pages
- **Check**: Open browser console and type `typeof THREE` - should return "object"

#### "Export failed: Scene not found"

- **Cause**: Scene was removed or garbage collected
- **Solution**: Click "Scan Page" again to refresh detection

#### "CORS blocks asset reading"

- **Cause**: Textures loaded from different domain without CORS headers
- **Solution**: Geometry will export but textures may be missing
- **Note**: This is a browser security limitation, not an extension bug

#### "No exportable content"

- **Cause**: Canvas uses raw WebGL without accessible scene graph
- **Solution**: Extension requires Three.js Scene objects, can't export raw WebGL

## ⚠️ Important Legal and Ethical Notes

### Authorized Use Only

This extension is designed for:
- ✅ Inspecting 3D content on pages you own or have permission to access
- ✅ Educational and learning purposes
- ✅ Debugging and development
- ✅ Authorized research and testing

**DO NOT USE** for:
- ❌ Bypassing DRM or copy protection
- ❌ Stealing copyrighted 3D models
- ❌ Violating website terms of service
- ❌ Commercial use of extracted assets without permission

### Limitations by Design

This extension deliberately **DOES NOT**:
- Bypass obfuscation or anti-scraping measures
- Defeat authentication or access controls
- Harvest credentials or tokens
- Reverse engineer protected content
- Break encryption or security measures

### Your Responsibility

You are responsible for:
- Respecting intellectual property rights
- Complying with website terms of service
- Obtaining proper permissions before exporting assets
- Following applicable laws and regulations

## 🔒 Privacy & Permissions

### Requested Permissions

- **activeTab** - Access current tab only when popup is opened
- **scripting** - Inject content script for detection
- **downloads** - Save exported files to your computer

### What We DON'T Do

- ❌ No data collection or telemetry
- ❌ No network requests to external servers
- ❌ No tracking or analytics
- ❌ No access to other tabs or browsing history
- ❌ All processing happens locally in your browser

## 🧪 Testing the Extension

### Test on Three.js Examples

1. Visit: https://threejs.org/examples/#webgl_animation_keyframes
2. Open MeshGrab popup
3. Should detect: 1+ canvases, 1 scene, multiple meshes
4. Export as GLB and open in a 3D viewer

### Test on Your Own Project

Create a simple Three.js page:

```html
<!DOCTYPE html>
<html>
<head>
  <title>Test Three.js Scene</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
</head>
<body>
  <script>
    // Create scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer();
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);
    
    // Add a cube
    const geometry = new THREE.BoxGeometry();
    const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);
    
    camera.position.z = 5;
    
    // Animation loop
    function animate() {
      requestAnimationFrame(animate);
      cube.rotation.x += 0.01;
      cube.rotation.y += 0.01;
      renderer.render(scene, camera);
    }
    animate();
    
    // Make scene global so MeshGrab can find it
    window.scene = scene;
  </script>
</body>
</html>
```

## 🛠️ Development

### File Structure

```
web-model-exporter/
├── manifest.json          # Extension manifest (Manifest V3)
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic and event handlers
├── content.js            # Content script (ISOLATED world)
├── inject.js             # Injected script (MAIN world)
├── lib/
│   ├── GLTFExporter.js   # Three.js GLTF/GLB exporter
│   ├── OBJExporter.js    # Three.js OBJ exporter
│   └── three.module.min.js # Placeholder (uses page's Three.js)
└── icons/                # Extension icons
```

### Message Flow

```
Popup (popup.js)
    ↓ chrome.tabs.sendMessage
Content Script (content.js, ISOLATED world)
    ↓ window.dispatchEvent('meshgrab-request')
Inject Script (inject.js, MAIN world) ← Has access to page's THREE
    ↓ window.dispatchEvent('meshgrab-response')
Content Script (content.js)
    ↓ sendResponse
Popup (popup.js)
```

### Key Design Decisions

1. **MAIN World Injection**: Required to access page's Three.js instance
2. **Custom Events**: Bridge between ISOLATED and MAIN worlds
3. **Dynamic Exporter Loading**: Reduces initial bundle size
4. **Network Interception**: Captures model files as they load
5. **Non-Invasive Hooking**: Doesn't modify Three.js behavior

## 🐛 Known Issues

1. **Limited Raw WebGL Support**: Only works with Three.js, not raw WebGL contexts
2. **CORS Texture Limitations**: External textures may not export due to browser security
3. **Scene Detection Heuristics**: May not find scenes in deeply nested or obfuscated code
4. **Large Model Performance**: Very complex scenes may take time to export

## 🔮 Future Enhancements

- [ ] Support for other 3D libraries (Babylon.js, A-Frame)
- [ ] Advanced scene filtering and selection
- [ ] Texture download and packaging
- [ ] FBX export support
- [ ] Batch export of multiple scenes
- [ ] Scene preview in popup
- [ ] Export settings and optimization options

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

- **Issues**: https://github.com/yourusername/meshgrab/issues
- **Discussions**: https://github.com/yourusername/meshgrab/discussions

## 🙏 Acknowledgments

- Three.js team for the excellent 3D library
- Chrome Extensions team for Manifest V3 documentation
- Open source community for inspiration and tools

---

**Made with ❤️ by developers, for developers**

*Remember: Use responsibly and respect intellectual property rights!*

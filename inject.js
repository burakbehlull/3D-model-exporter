// Inject script - runs in MAIN world context with access to page's Three.js

(function() {
  'use strict';
  
  console.log('[3D Model Exporter] Inject script initializing...');
  
  // Storage for detected scenes and models
  const detectedData = {
    scenes: [],
    models: [],
    renderers: [],
    canvases: []
  };
  
  // Track loaded model files
  const loadedModels = [];
  
  // Hook into fetch and XMLHttpRequest to capture model loads
  interceptNetworkRequests();
  
  // Hook into Three.js if available
  hookThreeJS();
  
  // Listen for requests from content script
  window.addEventListener('meshgrab-request', async (event) => {
    const { action, requestId, format, target } = event.detail;
    
    try {
      if (action === 'scan') {
        const data = await scanPage();
        sendResponse(requestId, 'scanResponse', { data });
      } else if (action === 'export') {
        const downloadUrl = await exportModel(format, target);
        sendResponse(requestId, 'exportResponse', { downloadUrl });
      }
    } catch (error) {
      console.error('[3D Model Exporter] Error:', error);
      sendResponse(requestId, action + 'Response', { error: error.message });
    }
  });
  
  // Send response back to content script
  function sendResponse(requestId, action, data) {
    window.dispatchEvent(new CustomEvent('meshgrab-response', {
      detail: { requestId, action, ...data }
    }));
  }
  
  // Scan page for Three.js content
  async function scanPage() {
    console.log('[3D Model Exporter] Scanning page...');
    
    detectedData.scenes = [];
    detectedData.renderers = [];
    detectedData.canvases = [];
    
    // Find all canvas elements
    const canvases = Array.from(document.querySelectorAll('canvas'));
    detectedData.canvases = canvases;
    
    console.log(`[3D Model Exporter] Found ${canvases.length} canvas elements`);
    
    // Check if Three.js is available
    if (typeof THREE === 'undefined' || !window.THREE) {
      console.log('[3D Model Exporter] Three.js not detected in global scope');
      return {
        canvasCount: canvases.length,
        scenes: [],
        models: loadedModels,
        totalMeshes: 0
      };
    }
    
    console.log('[3D Model Exporter] Three.js detected!');
    
    // Try to find scenes in various common locations
    const scenes = findThreeJSScenes();
    
    // Analyze each scene
    const sceneData = scenes.map(scene => {
      const meshCount = countMeshes(scene);
      return {
        meshCount,
        hasTextures: hasTextures(scene),
        hasMaterials: hasMaterials(scene)
      };
    });
    
    detectedData.scenes = scenes;
    
    const totalMeshes = sceneData.reduce((sum, s) => sum + s.meshCount, 0);
    
    console.log(`[3D Model Exporter] Found ${scenes.length} scenes with ${totalMeshes} total meshes`);
    
    return {
      canvasCount: canvases.length,
      scenes: sceneData,
      models: loadedModels,
      totalMeshes
    };
  }
  
  // Find Three.js scenes in the page
  function findThreeJSScenes() {
    const scenes = [];
    
    // Check common global variables
    const commonNames = ['scene', 'mainScene', 'threeScene', 'Scene', 'app'];
    
    for (const name of commonNames) {
      if (window[name] && window[name] instanceof THREE.Scene) {
        scenes.push(window[name]);
        console.log(`[3D Model Exporter] Found scene in window.${name}`);
      }
    }
    
    // Search through all window properties
    for (const key in window) {
      try {
        const obj = window[key];
        if (obj && obj instanceof THREE.Scene && !scenes.includes(obj)) {
          scenes.push(obj);
          console.log(`[3D Model Exporter] Found scene in window.${key}`);
        }
      } catch (e) {
        // Ignore access errors
      }
    }
    
    return scenes;
  }
  
  // Count meshes in a scene
  function countMeshes(scene) {
    let count = 0;
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        count++;
      }
    });
    return count;
  }
  
  // Check if scene has textures
  function hasTextures(scene) {
    let found = false;
    scene.traverse((object) => {
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(mat => {
          if (mat.map || mat.normalMap || mat.roughnessMap || mat.metalnessMap) {
            found = true;
          }
        });
      }
    });
    return found;
  }
  
  // Check if scene has materials
  function hasMaterials(scene) {
    let found = false;
    scene.traverse((object) => {
      if (object.material) {
        found = true;
      }
    });
    return found;
  }
  
  // Export model in specified format
  async function exportModel(format, target) {
    console.log(`[3D Model Exporter] Exporting ${target} as ${format}`);
    
    let exportObject = null;
    
    // Determine what to export
    if (target.startsWith('scene-')) {
      const index = parseInt(target.split('-')[1]);
      exportObject = detectedData.scenes[index];
      
      if (!exportObject) {
        throw new Error('Scene not found');
      }
    } else if (target.startsWith('model-')) {
      const index = parseInt(target.split('-')[1]);
      const modelData = loadedModels[index];
      
      if (!modelData) {
        throw new Error('Model not found');
      }
      
      // If we have the original file, download it directly
      if (modelData.blob) {
        return URL.createObjectURL(modelData.blob);
      }
      
      throw new Error('Model data not available for export');
    } else {
      throw new Error('Invalid export target');
    }
    
    // Load exporters dynamically
    await loadExporters();
    
    // Export based on format
    let blob;
    
    if (format === 'glb' || format === 'gltf') {
      blob = await exportGLTF(exportObject, format === 'glb');
    } else if (format === 'obj') {
      blob = await exportOBJ(exportObject);
    } else {
      throw new Error('Unsupported format');
    }
    
    // Create download URL
    return URL.createObjectURL(blob);
  }
  
  // Load Three.js exporters
  async function loadExporters() {
    if (window.GLTFExporter && window.OBJExporter) {
      return; // Already loaded
    }
    
    // Request exporter scripts from content script
    return new Promise((resolve, reject) => {
      const requestId = `load-${Date.now()}`;
      
      const responseHandler = (event) => {
        if (event.detail.requestId === requestId && event.detail.action === 'exportersLoaded') {
          window.removeEventListener('meshgrab-exporters', responseHandler);
          
          if (event.detail.error) {
            reject(new Error(event.detail.error));
          } else {
            console.log('[3D Model Exporter] Exporters loaded');
            resolve();
          }
        }
      };
      
      window.addEventListener('meshgrab-exporters', responseHandler);
      
      // Request exporters
      window.dispatchEvent(new CustomEvent('meshgrab-load-exporters', {
        detail: { requestId }
      }));
      
      // Timeout after 5 seconds
      setTimeout(() => {
        window.removeEventListener('meshgrab-exporters', responseHandler);
        reject(new Error('Timeout loading exporters'));
      }, 5000);
    });
  }
  
  // Export as GLTF/GLB
  function exportGLTF(object, binary = true) {
    return new Promise((resolve, reject) => {
      if (!window.GLTFExporter) {
        reject(new Error('GLTFExporter not available'));
        return;
      }
      
      const exporter = new THREE.GLTFExporter();
      
      exporter.parse(
        object,
        (result) => {
          if (binary) {
            resolve(new Blob([result], { type: 'application/octet-stream' }));
          } else {
            const json = JSON.stringify(result, null, 2);
            resolve(new Blob([json], { type: 'application/json' }));
          }
        },
        (error) => {
          reject(new Error('GLTF export failed: ' + error.message));
        },
        { binary }
      );
    });
  }
  
  // Export as OBJ
  function exportOBJ(object) {
    return new Promise((resolve, reject) => {
      if (!window.OBJExporter) {
        reject(new Error('OBJExporter not available'));
        return;
      }
      
      try {
        const exporter = new THREE.OBJExporter();
        const result = exporter.parse(object);
        resolve(new Blob([result], { type: 'text/plain' }));
      } catch (error) {
        reject(new Error('OBJ export failed: ' + error.message));
      }
    });
  }
  
  // Hook into Three.js constructor to track scenes
  function hookThreeJS() {
    if (typeof THREE === 'undefined' || !window.THREE) {
      // Three.js not loaded yet, try again later
      setTimeout(hookThreeJS, 500);
      return;
    }
    
    console.log('[3D Model Exporter] Hooking into Three.js');
    
    // We don't modify Three.js behavior, just detect what's available
    // This is non-invasive and respects the page's implementation
  }
  
  // Intercept network requests to capture loaded models
  function interceptNetworkRequests() {
    // Intercept fetch
    const originalFetch = window.fetch;
    window.fetch = async function(...args) {
      const response = await originalFetch.apply(this, args);
      
      // Clone response to allow reading
      const clonedResponse = response.clone();
      
      // Check if this is a 3D model file
      const url = typeof args[0] === 'string' ? args[0] : args[0].url;
      if (isModelFile(url)) {
        try {
          const blob = await clonedResponse.blob();
          loadedModels.push({
            url,
            blob,
            type: getModelType(url),
            timestamp: Date.now()
          });
          console.log(`[3D Model Exporter] Captured model: ${url}`);
        } catch (e) {
          console.error('[3D Model Exporter] Failed to capture model:', e);
        }
      }
      
      return response;
    };
    
    // Intercept XMLHttpRequest
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;
    
    XMLHttpRequest.prototype.open = function(method, url, ...rest) {
      this._meshgrab_url = url;
      return originalOpen.apply(this, [method, url, ...rest]);
    };
    
    XMLHttpRequest.prototype.send = function(...args) {
      if (isModelFile(this._meshgrab_url)) {
        this.addEventListener('load', function() {
          if (this.status === 200) {
            try {
              const blob = new Blob([this.response]);
              loadedModels.push({
                url: this._meshgrab_url,
                blob,
                type: getModelType(this._meshgrab_url),
                timestamp: Date.now()
              });
              console.log(`[MeshGrab] Captured model: ${this._meshgrab_url}`);
            } catch (e) {
              console.error('[MeshGrab] Failed to capture model:', e);
            }
          }
        });
      }
      return originalSend.apply(this, args);
    };
  }
  
  // Check if URL is a model file
  function isModelFile(url) {
    if (!url) return false;
    const lowerUrl = url.toLowerCase();
    return lowerUrl.endsWith('.glb') || 
           lowerUrl.endsWith('.gltf') || 
           lowerUrl.endsWith('.obj') ||
           lowerUrl.endsWith('.fbx') ||
           lowerUrl.includes('.glb?') ||
           lowerUrl.includes('.gltf?');
  }
  
  // Get model type from URL
  function getModelType(url) {
    if (!url) return 'unknown';
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes('.glb')) return 'glb';
    if (lowerUrl.includes('.gltf')) return 'gltf';
    if (lowerUrl.includes('.obj')) return 'obj';
    if (lowerUrl.includes('.fbx')) return 'fbx';
    return 'unknown';
  }
  
  console.log('[3D Model Exporter] Inject script ready');
})();

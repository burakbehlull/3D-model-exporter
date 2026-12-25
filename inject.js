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
    const foundScenes = new Set(); // Track unique scenes
    
    // Method 1: Check common global variables
    const commonNames = ['scene', 'mainScene', 'threeScene', 'Scene', 'app'];
    
    for (const name of commonNames) {
      if (window[name] && window[name] instanceof THREE.Scene) {
        if (!foundScenes.has(window[name])) {
          scenes.push(window[name]);
          foundScenes.add(window[name]);
          console.log(`[3D Model Exporter] Found scene in window.${name}`);
        }
      }
    }
    
    // Method 2: Search through all window properties
    for (const key in window) {
      try {
        const obj = window[key];
        if (obj && obj instanceof THREE.Scene && !foundScenes.has(obj)) {
          scenes.push(obj);
          foundScenes.add(obj);
          console.log(`[3D Model Exporter] Found scene in window.${key}`);
        }
      } catch (e) {
        // Ignore access errors
      }
    }
    
    // Method 3: Extract from Canvas elements (CRITICAL FOR EMBEDDED VIEWERS!)
    const canvases = document.querySelectorAll('canvas');
    console.log(`[3D Model Exporter] Checking ${canvases.length} canvas elements for Three.js contexts...`);
    
    canvases.forEach((canvas, index) => {
      try {
        // Check if canvas has Three.js WebGL context
        const ctx = canvas.getContext('webgl') || canvas.getContext('webgl2') || canvas.getContext('experimental-webgl');
        
        if (ctx) {
          console.log(`[3D Model Exporter] Canvas ${index} has WebGL context`);
          
          // Try to find renderer in canvas or parent elements
          const renderer = findRendererFromCanvas(canvas);
          
          if (renderer && renderer.domElement === canvas) {
            console.log(`[3D Model Exporter] Found THREE.WebGLRenderer on canvas ${index}`);
            
            // Try to extract scene from renderer
            // Some renderers store the scene internally
            if (renderer._scene && renderer._scene instanceof THREE.Scene) {
              if (!foundScenes.has(renderer._scene)) {
                scenes.push(renderer._scene);
                foundScenes.add(renderer._scene);
                console.log(`[3D Model Exporter] Extracted scene from renderer._scene`);
              }
            }
            
            // Store renderer for later use
            detectedData.renderers.push(renderer);
          }
          
          // Try to find scene from canvas data attributes or attached properties
          if (canvas.__three_scene && canvas.__three_scene instanceof THREE.Scene) {
            if (!foundScenes.has(canvas.__three_scene)) {
              scenes.push(canvas.__three_scene);
              foundScenes.add(canvas.__three_scene);
              console.log(`[3D Model Exporter] Found scene attached to canvas ${index}`);
            }
          }
        }
      } catch (e) {
        console.debug(`[3D Model Exporter] Error checking canvas ${index}:`, e);
      }
    });
    
    // Method 4: Deep search in React/Vue component trees
    const reactScenes = findScenesInReactComponents();
    reactScenes.forEach(scene => {
      if (!foundScenes.has(scene)) {
        scenes.push(scene);
        foundScenes.add(scene);
        console.log(`[3D Model Exporter] Found scene in React/Vue component`);
      }
    });
    
    return scenes;
  }
  
  // Try to find renderer from canvas element
  function findRendererFromCanvas(canvas) {
    // Check if renderer is attached to canvas
    if (canvas.__three_renderer) {
      return canvas.__three_renderer;
    }
    
    // Check parent elements
    let element = canvas;
    while (element) {
      if (element.__three_renderer) {
        return element.__three_renderer;
      }
      
      // Check for common property names
      if (element.renderer && element.renderer.domElement === canvas) {
        return element.renderer;
      }
      
      element = element.parentElement;
    }
    
    // Search all THREE.WebGLRenderer instances in window
    for (const key in window) {
      try {
        const obj = window[key];
        if (obj && obj instanceof THREE.WebGLRenderer && obj.domElement === canvas) {
          return obj;
        }
      } catch (e) {
        // Ignore
      }
    }
    
    return null;
  }
  
  // Find scenes in React/Vue component trees
  function findScenesInReactComponents() {
    const scenes = [];
    
    try {
      // Look for React Fiber nodes
      const allElements = document.querySelectorAll('*');
      
      allElements.forEach(element => {
        // React Fiber
        const fiberKey = Object.keys(element).find(key => key.startsWith('__reactFiber') || key.startsWith('__reactInternalInstance'));
        
        if (fiberKey) {
          const fiber = element[fiberKey];
          const scene = searchFiberForScene(fiber);
          if (scene) scenes.push(scene);
        }
        
        // Vue
        if (element.__vue__) {
          const scene = searchVueForScene(element.__vue__);
          if (scene) scenes.push(scene);
        }
      });
    } catch (e) {
      console.debug('[3D Model Exporter] Error searching component trees:', e);
    }
    
    return scenes;
  }
  
  // Search React Fiber for THREE.Scene
  function searchFiberForScene(fiber, depth = 0, maxDepth = 10) {
    if (!fiber || depth > maxDepth) return null;
    
    try {
      // Check memoizedProps
      if (fiber.memoizedProps) {
        for (const key in fiber.memoizedProps) {
          const prop = fiber.memoizedProps[key];
          if (prop && prop instanceof THREE.Scene) {
            return prop;
          }
        }
      }
      
      // Check memoizedState
      if (fiber.memoizedState) {
        for (const key in fiber.memoizedState) {
          const state = fiber.memoizedState[key];
          if (state && state instanceof THREE.Scene) {
            return state;
          }
        }
      }
      
      // Recurse to child and sibling
      const childScene = searchFiberForScene(fiber.child, depth + 1, maxDepth);
      if (childScene) return childScene;
      
      const siblingScene = searchFiberForScene(fiber.sibling, depth + 1, maxDepth);
      if (siblingScene) return siblingScene;
    } catch (e) {
      // Ignore
    }
    
    return null;
  }
  
  // Search Vue component for THREE.Scene
  function searchVueForScene(vm, depth = 0, maxDepth = 10) {
    if (!vm || depth > maxDepth) return null;
    
    try {
      // Check Vue instance properties
      for (const key in vm) {
        const prop = vm[key];
        if (prop && prop instanceof THREE.Scene) {
          return prop;
        }
      }
      
      // Check $data
      if (vm.$data) {
        for (const key in vm.$data) {
          const data = vm.$data[key];
          if (data && data instanceof THREE.Scene) {
            return data;
          }
        }
      }
      
      // Recurse to children
      if (vm.$children) {
        for (const child of vm.$children) {
          const scene = searchVueForScene(child, depth + 1, maxDepth);
          if (scene) return scene;
        }
      }
    } catch (e) {
      // Ignore
    }
    
    return null;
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

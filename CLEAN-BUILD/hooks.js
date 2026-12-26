// hooks.js - MAIN world hooks (Worker, fetch, createObjectURL)
// Runs BEFORE page JavaScript for Meshy.ai worker interception

(function() {
  'use strict';
  
  console.log('[3D Exporter v1.0.0] Hooks initializing in MAIN world...');
  
  const capturedModels = [];
  const isMeshyAI = window.location.hostname.includes('meshy.ai');
  
  // ========================================
  // 1. WORKER HOOKING (Meshy.ai Priority)
  // ========================================
  
  if (isMeshyAI) {
    console.log('[Meshy:WORKER] Meshy.ai detected - installing Worker hooks');
    
    const OriginalWorker = window.Worker;
    
    window.Worker = new Proxy(OriginalWorker, {
      construct(target, args) {
        const worker = new target(...args);
        const workerURL = args[0];
        
        console.log('[Meshy:WORKER] 🔧 Worker created:', workerURL);
        
        // Hook postMessage to see what's being sent TO the worker
        const originalPostMessage = worker.postMessage.bind(worker);
        worker.postMessage = function(...postArgs) {
          console.log('[Meshy:WORKER] 📤 postMessage called, data type:', typeof postArgs[0]);
          if (postArgs[0] instanceof ArrayBuffer) {
            console.log('[Meshy:WORKER] 📤 Sending ArrayBuffer to worker:', postArgs[0].byteLength, 'bytes');
          }
          return originalPostMessage(...postArgs);
        };
        
        // Track handlers separately to avoid breaking the original
        let customHandlers = [];
        
        // Store original property descriptor
        const originalDescriptor = Object.getOwnPropertyDescriptor(Worker.prototype, 'onmessage');
        
        // Create new property that calls both our hook AND the original
        let userHandler = null;
        
        Object.defineProperty(worker, 'onmessage', {
          get() {
            return userHandler;
          },
          set(handler) {
            console.log('[Meshy:WORKER] onmessage setter called');
            userHandler = handler;
            
            // Create wrapper that calls our inspection THEN the original
            const inspectorWrapper = function(event) {
              try {
                // OUR inspection code
                if (event.data && event.data instanceof ArrayBuffer) {
                  console.log('[Meshy:WORKER] ✅ ArrayBuffer detected:', event.data.byteLength, 'bytes');
                  
                  const view = new Uint8Array(event.data, 0, Math.min(4, event.data.byteLength));
                  const signature = String.fromCharCode(...view);
                  
                  if (signature === 'glTF') {
                    console.log('[Meshy:CAPTURE] ✅✅✅ GLB FILE CAPTURED from Worker!');
                    const copy = event.data.slice(0);
                    captureModel(copy, 'worker-decrypt');
                  }
                } else if (event.data && typeof event.data === 'object') {
                  for (const key in event.data) {
                    const val = event.data[key];
                    if (val instanceof ArrayBuffer) {
                      console.log('[Meshy:WORKER] ArrayBuffer in event.data.' + key);
                      
                      const view = new Uint8Array(val, 0, Math.min(4, val.byteLength));
                      const sig = String.fromCharCode(...view);
                      if (sig === 'glTF') {
                        console.log('[Meshy:CAPTURE] ✅ GLB from nested property!');
                        const copy = val.slice(0);
                        captureModel(copy, 'worker-nested');
                      }
                    }
                  }
                }
              } catch (e) {
                console.error('[Meshy:WORKER] Hook error:', e);
              }
              
              // ALWAYS call the original handler (critical!)
              if (userHandler) {
                try {
                  return userHandler.call(worker, event);
                } catch (e) {
                  console.error('[Meshy:WORKER] User handler error:', e);
                  throw e; // Re-throw to preserve original behavior
                }
              }
            };
            
            // Set the wrapper using the original descriptor if available
            if (originalDescriptor && originalDescriptor.set) {
              originalDescriptor.set.call(worker, inspectorWrapper);
            }
          },
          configurable: true,
          enumerable: true
        });
        
        // Also hook addEventListener('message')
        const originalAddEventListener = worker.addEventListener.bind(worker);
        worker.addEventListener = function(type, listener, options) {
          if (type === 'message' && listener) {
            console.log('[Meshy:WORKER] addEventListener("message") called');
            
            const wrappedListener = function(event) {
              try {
                if (event.data && event.data instanceof ArrayBuffer) {
                  const view = new Uint8Array(event.data, 0, Math.min(4, event.data.byteLength));
                  if (view.length === 4 && String.fromCharCode(...view) === 'glTF') {
                    console.log('[Meshy:CAPTURE] ✅ GLB from addEventListener!');
                    captureModel(event.data.slice(0), 'worker-listener');
                  }
                }
              } catch (e) {
                console.error('[Meshy:WORKER] addEventListener hook error:', e);
              }
              
              // Always call original
              return listener.call(this, event);
            };
            
            return originalAddEventListener(type, wrappedListener, options);
          }
          return originalAddEventListener(type, listener, options);
        };
        
        return worker;
      }
    });
    
    console.log('[Meshy:WORKER] ✅ Worker Proxy installed');
  }
  
  // ========================================
  // 2. URL.createObjectURL HOOKING
  // ========================================
  
  const originalCreateObjectURL = URL.createObjectURL;
  URL.createObjectURL = function(blob) {
    const url = originalCreateObjectURL.call(this, blob);
    
    // Check if Blob is a GLB
    if (blob instanceof Blob && blob.size > 1000) {
      console.log('[Meshy:CAPTURE] createObjectURL called, blob size:', blob.size);
      
      // Read Blob to check signature
      const reader = new FileReader();
      reader.onload = function(e) {
        const buffer = e.target.result;
        const view = new Uint8Array(buffer, 0, 4);
        const signature = String.fromCharCode(...view);
        
        if (signature === 'glTF') {
          console.log('[Meshy:CAPTURE] ✅✅✅ GLB BLOB CAPTURED from createObjectURL!');
          captureModel(buffer, 'createObjectURL');
        }
      };
      reader.readAsArrayBuffer(blob.slice(0, Math.min(blob.size, 10 * 1024 * 1024))); // Max 10MB
    }
    
    return url;
  };
  
  console.log('[Meshy:CAPTURE] ✅ createObjectURL hook installed');
  
  // ========================================
  // 3. FETCH HOOKING (General)
  // ========================================
  
  const originalFetch = window.fetch;
  window.fetch = async function(...args) {
    const url = typeof args[0] === 'string' ? args[0] : args[0]?.url;
    
    // Log GLB/GLTF requests
    if (url && (url.includes('.glb') || url.includes('.gltf') || url.includes('model'))) {
      console.log('[Meshy:CAPTURE] 🔍 Fetch GLB request:', url);
    }
    
    const response = await originalFetch.apply(this, args);
    
    // Intercept GLB responses
    if (url && (url.endsWith('.glb') || url.endsWith('.gltf') || url.includes('.glb?'))) {
      const cloned = response.clone();
      
      try {
        const buffer = await cloned.arrayBuffer();
        console.log('[Meshy:CAPTURE] ✅ GLB from fetch:', url);
        captureModel(buffer, 'fetch', url);
      } catch (e) {
        console.error('[Meshy:CAPTURE] Fetch clone error:', e);
      }
    }
    
    return response;
  };
  
  console.log('[Meshy:CAPTURE] ✅ Fetch hook installed');
  
  // ========================================
  // 4. XMLHttpRequest HOOKING
  // ========================================
  
  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;
  
  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    this._captureURL = url;
    return originalOpen.call(this, method, url, ...rest);
  };
  
  XMLHttpRequest.prototype.send = function(...args) {
    if (this._captureURL && (this._captureURL.includes('.glb') || this._captureURL.includes('.gltf'))) {
      this.addEventListener('load', function() {
        if (this.status === 200 && this.response) {
          console.log('[Meshy:CAPTURE] ✅ GLB from XHR:', this._captureURL);
          
          let buffer = this.response;
          if (typeof buffer === 'string') {
            // Convert to ArrayBuffer if needed
            const enc = new TextEncoder();
            buffer = enc.encode(buffer).buffer;
          }
          captureModel(buffer, 'xhr', this._captureURL);
        }
      });
    }
    return originalSend.apply(this, args);
  };
  
  console.log('[Meshy:CAPTURE] ✅ XHR hook installed');
  
  // ========================================
  // CAPTURE FUNCTION
  // ========================================
  
  function captureModel(buffer, source, url = null) {
    try {
      // Verify it's a valid GLB
      const view = new Uint8Array(buffer, 0, 12);
      const magic = String.fromCharCode(view[0], view[1], view[2], view[3]);
      
      if (magic !== 'glTF') {
        console.log('[Meshy:CAPTURE] ⚠️ Not a valid GLB file');
        return;
      }
      
      const version = view[4] | (view[5] << 8) | (view[6] << 16) | (view[7] << 24);
      const length = view[8] | (view[9] << 8) | (view[10] << 16) | (view[11] << 24);
      
      console.log(`[Meshy:CAPTURE] ✅ Valid GLB v${version}, size: ${length} bytes`);
      
      const model = {
        id: Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        buffer: buffer,
        size: buffer.byteLength,
        source: source,
        url: url,
        timestamp: Date.now(),
        filename: url ? url.split('/').pop().split('?')[0] : `model_${Date.now()}.glb`
      };
      
      capturedModels.push(model);
      
      // Send to background via postMessage
      window.postMessage({
        type: 'MODEL_CAPTURED',
        model: {
          id: model.id,
          size: model.size,
          source: model.source,
          url: model.url,
          timestamp: model.timestamp,
          filename: model.filename
        }
      }, '*');
      
      console.log(`[Meshy:CAPTURE] ✅✅✅ Model #${capturedModels.length} captured! Total: ${capturedModels.length}`);
      
    } catch (e) {
      console.error('[Meshy:CAPTURE] Capture error:', e);
    }
  }
  
  // ========================================
  // MESSAGE LISTENER (for download requests)
  // ========================================
  
  window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'DOWNLOAD_MODEL') {
      const modelId = event.data.modelId;
      const model = capturedModels.find(m => m.id === modelId);
      
      if (model) {
        console.log('[Meshy:CAPTURE] ✅ Download request matched, model size:', model.size);
        
        // Send ArrayBuffer back
        window.postMessage({
          type: 'MODEL_DATA',
          modelId: modelId,
          buffer: model.buffer,
          filename: model.filename
        }, '*');
        
        console.log('[Meshy:CAPTURE] ✅ MODEL_DATA posted to window');
      } else {
        console.error('[Meshy:CAPTURE] ❌ Model not found:', modelId);
      }
    } else if (event.data && event.data.type === 'GET_MODELS') {
      // Send model list
      window.postMessage({
        type: 'MODELS_LIST',
        models: capturedModels.map(m => ({
          id: m.id,
          size: m.size,
          source: m.source,
          url: m.url,
          timestamp: m.timestamp,
          filename: m.filename
        }))
      }, '*');
    }
  });
  
  console.log('[3D Exporter] ✅ All hooks installed successfully');
  
})();

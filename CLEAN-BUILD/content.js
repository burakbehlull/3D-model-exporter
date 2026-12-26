// Content script - ISOLATED world (bridge between MAIN and background)

console.log('[3D Exporter] Content script (ISOLATED) loaded');

// Listen for messages from MAIN world (hooks.js)
window.addEventListener('message', async (event) => {
  // Only accept messages from same origin
  if (event.source !== window) return;
  
  const data = event.data;
  
  if (data.type === 'MODEL_CAPTURED') {
    console.log('[Content] Model captured in MAIN world:', data.model);
    
    // Save metadata to storage
    chrome.runtime.sendMessage({
      type: 'SAVE_MODEL',
      model: data.model
    });
  }
  
  if (data.type === 'MODEL_DATA') {
    console.log('[Content] Model data received, initiating download...');
    
    // Send to background for download
    chrome.runtime.sendMessage({
      type: 'DOWNLOAD_MODEL',
      buffer: data.buffer,
      filename: data.filename
    }, (response) => {
      if (response && response.success) {
        console.log('[Content] ✅ Download started successfully');
      } else {
        console.error('[Content] Download failed:', response?.error);
      }
    });
  }
});

// Listen for download requests from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'REQUEST_DOWNLOAD') {
    console.log('[Content] Download requested for model:', message.modelId);
    
    // Request model data from MAIN world
    window.postMessage({
      type: 'DOWNLOAD_MODEL',
      modelId: message.modelId
    }, '*');
    
    sendResponse({ success: true });
  }
  
  if (message.type === 'GET_MODELS') {
    // Request models list from MAIN world
    window.postMessage({
      type: 'GET_MODELS'
    }, '*');
    
    sendResponse({ success: true });
  }
  
  return true;
});

// Load exporter library into page context
function loadExporter(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL(src);
    script.onload = () => {
      resolve();
      script.remove();
    };
    script.onerror = () => {
      reject(new Error(`Failed to load ${src}`));
      script.remove();
    };
    (document.head || document.documentElement).appendChild(script);
  });
}

// Listen for exporter loading requests from inject.js
window.addEventListener('meshgrab-load-exporters', async (event) => {
  const { requestId } = event.detail;
  
  try {
    // Load both exporters
    await loadExporter('lib/GLTFExporter.js');
    await loadExporter('lib/OBJExporter.js');
    
    // Notify inject.js that exporters are loaded
    window.dispatchEvent(new CustomEvent('meshgrab-exporters', {
      detail: { requestId, action: 'exportersLoaded' }
    }));
  } catch (error) {
    console.error('[MeshGrab] Failed to load exporters:', error);
    window.dispatchEvent(new CustomEvent('meshgrab-exporters', {
      detail: { requestId, action: 'exportersLoaded', error: error.message }
    }));
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scan') {
    handleScan(sendResponse);
    return true; // Keep channel open for async response
  } else if (request.action === 'export') {
    handleExport(request.format, request.target, sendResponse);
    return true;
  }
});

// Handle scan request
function handleScan(sendResponse) {
  // Send message to injected script via custom event
  const requestId = generateRequestId();
  
  // Listen for response
  const responseHandler = (event) => {
    if (event.detail.requestId === requestId && event.detail.action === 'scanResponse') {
      window.removeEventListener('meshgrab-response', responseHandler);
      
      if (event.detail.error) {
        sendResponse({ error: event.detail.error });
      } else {
        sendResponse({ data: event.detail.data });
      }
    }
  };
  
  window.addEventListener('meshgrab-response', responseHandler);
  
  // Send scan request
  window.dispatchEvent(new CustomEvent('meshgrab-request', {
    detail: { action: 'scan', requestId }
  }));
  
  // Timeout after 5 seconds
  setTimeout(() => {
    window.removeEventListener('meshgrab-response', responseHandler);
    sendResponse({ error: 'Scan timeout - page may not be using Three.js' });
  }, 5000);
}

// Handle export request
function handleExport(format, target, sendResponse) {
  const requestId = generateRequestId();
  
  // Listen for response
  const responseHandler = (event) => {
    if (event.detail.requestId === requestId && event.detail.action === 'exportResponse') {
      window.removeEventListener('meshgrab-response', responseHandler);
      
      if (event.detail.error) {
        sendResponse({ error: event.detail.error });
      } else {
        sendResponse({ downloadUrl: event.detail.downloadUrl });
      }
    }
  };
  
  window.addEventListener('meshgrab-response', responseHandler);
  
  // Send export request
  window.dispatchEvent(new CustomEvent('meshgrab-request', {
    detail: { action: 'export', format, target, requestId }
  }));
  
  // Timeout after 10 seconds
  setTimeout(() => {
    window.removeEventListener('meshgrab-response', responseHandler);
    sendResponse({ error: 'Export timeout' });
  }, 10000);
}

// Generate unique request ID
function generateRequestId() {
  return `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Log initialization
console.log('[3D Model Exporter] Content script loaded');

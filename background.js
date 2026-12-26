// background.js - Service worker for downloads and storage

console.log('[3D Exporter] Background service worker started');

// Handle downloads
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'DOWNLOAD_MODEL') {
    console.log('[Background] Download request received:', message.filename);
    
    try {
      // Create Blob from ArrayBuffer
      const blob = new Blob([message.buffer], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      
      console.log('[Background] Blob URL created:', url);
      
      // Download file with saveAs dialog
      chrome.downloads.download({
        url: url,
        filename: message.filename || `model_${Date.now()}.glb`,
        saveAs: true  // This opens the "Save As" dialog
      }, (downloadId) => {
        if (chrome.runtime.lastError) {
          console.error('[Background] Download error:', chrome.runtime.lastError);
          sendResponse({ success: false, error: chrome.runtime.lastError.message });
        } else {
          console.log('[Background] ✅ Download started:', downloadId);
          sendResponse({ success: true, downloadId: downloadId });
          
          // Clean up object URL after download starts
          setTimeout(() => {
            URL.revokeObjectURL(url);
            console.log('[Background] Blob URL revoked');
          }, 10000);
        }
      });
    } catch (error) {
      console.error('[Background] Download setup error:', error);
      sendResponse({ success: false, error: error.message });
    }
    
    return true; // Keep message channel open for async response
  }
  
  if (message.type === 'SAVE_MODEL') {
    // Save to storage
    chrome.storage.local.get(['capturedModels'], (result) => {
      const models = result.capturedModels || [];
      models.push({
        id: message.model.id,
        size: message.model.size,
        source: message.model.source,
        url: message.model.url,
        timestamp: message.model.timestamp,
        filename: message.model.filename
      });
      
      chrome.storage.local.set({ capturedModels: models }, () => {
        console.log('[Background] Model metadata saved');
        sendResponse({ success: true });
      });
    });
    
    return true;
  }
});

// Update badge when models are captured
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (changes.capturedModels) {
    const count = changes.capturedModels.newValue?.length || 0;
    if (count > 0) {
      chrome.action.setBadgeText({ text: count.toString() });
      chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' });
    } else {
      chrome.action.setBadgeText({ text: '' });
    }
  }
});

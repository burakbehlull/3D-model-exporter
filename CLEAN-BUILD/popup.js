// Popup script for 3D Model Exporter extension v1.0.1

console.log('[Popup] Initializing...');

let capturedModels = [];

// DOM elements
let canvasCountEl, sceneCountEl, meshCountEl, modelCountEl;
let scanBtn, exportBtn, formatSelect, targetSelect, messageEl;

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  console.log('[Popup] DOM loaded');
  
  // Get DOM elements
  canvasCountEl = document.getElementById('canvas-count');
  sceneCountEl = document.getElementById('scene-count');
  meshCountEl = document.getElementById('mesh-count');
  modelCountEl = document.getElementById('model-count');
  scanBtn = document.getElementById('scan-btn');
  exportBtn = document.getElementById('export-btn');
  formatSelect = document.getElementById('format-select');
  targetSelect = document.getElementById('target-select');
  messageEl = document.getElementById('message');
  
  // Add event listeners
  if (scanBtn) scanBtn.addEventListener('click', scanPage);
  if (exportBtn) exportBtn.addEventListener('click', downloadModels);
  
  // Load captured models from storage
  await loadCapturedModels();
  
  // Request models from active tab
  requestModelsFromPage();
});

// Load models from storage
async function loadCapturedModels() {
  chrome.storage.local.get(['capturedModels'], (result) => {
    capturedModels = result.capturedModels || [];
    updateUI();
  });
}

// Request models list from page
async function requestModelsFromPage() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab?.id) {
      showMessage('No active tab found', 'error');
      return;
    }
    
    // Send request to content script
    chrome.tabs.sendMessage(tab.id, { type: 'GET_MODELS' }, (response) => {
      if (chrome.runtime.lastError) {
        console.log('[Popup] Content script not ready:', chrome.runtime.lastError.message);
      } else {
        console.log('[Popup] Models request sent');
      }
    });
    
  } catch (error) {
    console.error('[Popup] Error requesting models:', error);
  }
}

// Scan page for 3D content
async function scanPage() {
  if (!scanBtn) return;
  
  showMessage('Scanning page...', 'info');
  scanBtn.disabled = true;
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab?.id) {
      showMessage('No active tab found', 'error');
      scanBtn.disabled = false;
      return;
    }
    
    // Send scan request to content script
    chrome.tabs.sendMessage(tab.id, { action: 'scan' }, (response) => {
      scanBtn.disabled = false;
      
      if (chrome.runtime.lastError) {
        showMessage('Error: ' + chrome.runtime.lastError.message, 'error');
      } else if (response && response.error) {
        showMessage(response.error, 'error');
      } else if (response && response.data) {
        // Update counters
        if (canvasCountEl) canvasCountEl.textContent = response.data.canvasCount || 0;
        if (sceneCountEl) sceneCountEl.textContent = response.data.sceneCount || 0;
        if (meshCountEl) meshCountEl.textContent = response.data.meshCount || 0;
        
        showMessage('✅ Scan complete!', 'success');
      }
    });
    
  } catch (error) {
    console.error('[Popup] Scan error:', error);
    showMessage('Error: ' + error.message, 'error');
    scanBtn.disabled = false;
  }
}

// Update UI
function updateUI() {
  const count = capturedModels.length;
  
  if (modelCountEl) {
    modelCountEl.textContent = count;
    modelCountEl.classList.toggle('zero', count === 0);
  }
  
  // Update target select
  if (!targetSelect) return;
  
  targetSelect.innerHTML = '';
  
  if (count === 0) {
    targetSelect.innerHTML = '<option value="">No models captured</option>';
    targetSelect.disabled = true;
    if (exportBtn) exportBtn.disabled = true;
  } else {
    targetSelect.disabled = false;
    if (exportBtn) exportBtn.disabled = false;
    
    capturedModels.forEach((model, index) => {
      const option = document.createElement('option');
      option.value = model.id;
      
      const sizeMB = (model.size / (1024 * 1024)).toFixed(2);
      const source = model.source.toUpperCase();
      
      option.textContent = `Model ${index + 1} [${source}] - ${sizeMB} MB`;
      targetSelect.appendChild(option);
    });
    
    showMessage(`✅ ${count} model(s) captured! Ready to download.`, 'success');
  }
}

// Download models
async function downloadModels() {
  if (!targetSelect || !exportBtn) return;
  
  const selectedId = targetSelect.value;
  
  if (!selectedId) {
    showMessage('Please select a model to download', 'error');
    return;
  }
  
  const model = capturedModels.find(m => m.id === selectedId);
  
  if (!model) {
    showMessage('Model not found', 'error');
    return;
  }
  
  showMessage('Requesting download...', 'info');
  exportBtn.disabled = true;
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab?.id) {
      showMessage('No active tab found', 'error');
      exportBtn.disabled = false;
      return;
    }
    
    // Request model data from content script  
    chrome.tabs.sendMessage(tab.id, {
      type: 'REQUEST_DOWNLOAD',
      modelId: selectedId
    }, (response) => {
      if (chrome.runtime.lastError) {
        showMessage('Error: ' + chrome.runtime.lastError.message, 'error');
        exportBtn.disabled = false;
        return;
      }
      
      // Response will trigger MODEL_DATA event in content script
      // which will be forwarded to background for download
      showMessage('✅ Download request sent!', 'success');
      setTimeout(() => {
        exportBtn.disabled = false;
      }, 1000);
    });
    
  } catch (error) {
    console.error('[Popup] Download error:', error);
    showMessage('Error: ' + error.message, 'error');
    exportBtn.disabled = false;
  }
}

// Show message
function showMessage(text, type = 'info') {
  if (!messageEl) return;
  
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  messageEl.style.display = 'block';
  
  if (type === 'success' || type === 'info') {
    setTimeout(() => {
      messageEl.style.display = 'none';
    }, 5000);
  }
}

// Listen for model updates
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (changes.capturedModels) {
    capturedModels = changes.capturedModels.newValue || [];
    updateUI();
  }
});

console.log('[Popup] Ready');

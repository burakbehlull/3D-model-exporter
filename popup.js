// Popup script for 3D Model Exporter extension v1.0.0

console.log('[Popup] Initializing...');

let capturedModels = [];

// DOM elements
const modelCountEl = document.getElementById('model-count');
const exportBtn = document.getElementById('export-btn');
const targetSelect = document.getElementById('target-select');
const messageEl = document.getElementById('message');

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  console.log('[Popup] DOM loaded');
  
  exportBtn.addEventListener('click', downloadModels);
  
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

// Update UI
function updateUI() {
  const count = capturedModels.length;
  
  modelCountEl.textContent = count;
  modelCountEl.classList.toggle('zero', count === 0);
  
  // Update target select
  targetSelect.innerHTML = '';
  
  if (count === 0) {
    targetSelect.innerHTML = '<option value="">No models captured</option>';
    targetSelect.disabled = true;
    exportBtn.disabled = true;
  } else {
    targetSelect.disabled = false;
    exportBtn.disabled = false;
    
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
    
    // Request download from content script
    chrome.tabs.sendMessage(tab.id, {
      type: 'REQUEST_DOWNLOAD',
      modelId: selectedId
    }, (response) => {
      if (chrome.runtime.lastError) {
        showMessage('Error: ' + chrome.runtime.lastError.message, 'error');
        exportBtn.disabled = false;
      } else if (response && response.success) {
        showMessage('✅ Download started!', 'success');
        setTimeout(() => {
          exportBtn.disabled = false;
        }, 2000);
      } else {
        showMessage('Download failed', 'error');
        exportBtn.disabled = false;
      }
    });
    
  } catch (error) {
    console.error('[Popup] Download error:', error);
    showMessage('Error: ' + error.message, 'error');
    exportBtn.disabled = false;
  }
}

// Show message
function showMessage(text, type = 'info') {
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

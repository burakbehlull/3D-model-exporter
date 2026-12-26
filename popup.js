// Popup script for 3D Model Exporter extension v0.2.0

let sceneData = null;

// DOM elements
const canvasCountEl = document.getElementById('canvas-count');
const sceneCountEl = document.getElementById('scene-count');
const meshCountEl = document.getElementById('mesh-count');
const modelCountEl = document.getElementById('model-count');
const scanBtn = document.getElementById('scan-btn');
const exportBtn = document.getElementById('export-btn');
const formatSelect = document.getElementById('format-select');
const targetSelect = document.getElementById('target-select');
const messageEl = document.getElementById('message');

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
  scanBtn.addEventListener('click', scanPage);
  exportBtn.addEventListener('click', exportModel);
  
  // Auto-scan on popup open
  scanPage();
});

// Scan the current page for 3D content
async function scanPage() {
  showMessage('Scanning page...', 'info');
  scanBtn.disabled = true;
  scanBtn.innerHTML = '🔍 Scanning<span class="loading"></span>';
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab?.id) {
      throw new Error('No active tab found');
    }

    // Ensure content script is injected
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
    } catch (e) {
      // Content script might already be injected, that's okay
      console.log('[MeshGrab] Content script injection note:', e.message);
    }

    // Send scan request to content script
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'scan' });
    
    if (response.error) {
      throw new Error(response.error);
    }
    
    sceneData = response.data;
    updateUI(sceneData);
    
    if (sceneData.scenes.length > 0 || sceneData.models.length > 0) {
      showMessage('✓ 3D content detected!', 'success');
      exportBtn.disabled = false;
      targetSelect.disabled = false;
      populateTargetSelect();
    } else {
      showMessage('No Three.js scenes or models detected on this page', 'info');
    }
    
  } catch (error) {
    console.error('Scan error:', error);
    showMessage(`Error: ${error.message}`, 'error');
  } finally {
    scanBtn.disabled = false;
    scanBtn.innerHTML = '🔍 Scan Page';
  }
}

// Update UI with scan results
function updateUI(data) {
  updateStatusValue(canvasCountEl, data.canvasCount);
  updateStatusValue(sceneCountEl, data.scenes.length);
  updateStatusValue(meshCountEl, data.totalMeshes);
  updateStatusValue(modelCountEl, data.models.length + (data.networkModels || 0));
  
  // Show network models count if different
  if (data.networkModels && data.networkModels > 0) {
    modelCountEl.title = `${data.networkModels} model(s) captured from network`;
  }
}

function updateStatusValue(element, value) {
  element.textContent = value;
  element.classList.toggle('zero', value === 0);
}

// Populate target selection dropdown
function populateTargetSelect() {
  targetSelect.innerHTML = '';
  
  // Add network-captured models FIRST (Tripo.ai style - direct download)
  if (sceneData.models && sceneData.models.length > 0) {
    const networkGroup = document.createElement('optgroup');
    networkGroup.label = '📦 Captured Models (Direct Download)';
    
    sceneData.models.forEach((model, index) => {
      const option = document.createElement('option');
      option.value = `model-${index}`;
      const filename = model.url.split('/').pop().split('?')[0] || 'model';
      const sizeKB = model.size ? ` (${(model.size / 1024).toFixed(2)} KB)` : '';
      option.textContent = `${filename}${sizeKB}`;
      option.title = model.url;
      networkGroup.appendChild(option);
    });
    
    targetSelect.appendChild(networkGroup);
  }
  
  // Add scenes SECOND (need export processing)
  if (sceneData.scenes && sceneData.scenes.length > 0) {
    const sceneGroup = document.createElement('optgroup');
    sceneGroup.label = '🎨 Three.js Scenes (Export Required)';
    
    sceneData.scenes.forEach((scene, index) => {
      const option = document.createElement('option');
      option.value = `scene-${index}`;
      option.textContent = `Scene ${index + 1} (${scene.meshCount} meshes)`;
      sceneGroup.appendChild(option);
    });
    
    targetSelect.appendChild(sceneGroup);
  }
  
  if (targetSelect.options.length === 0) {
    targetSelect.innerHTML = '<option value="">No exportable content</option>';
    targetSelect.disabled = true;
    exportBtn.disabled = true;
  }
}

// Export selected model
async function exportModel() {
  const format = formatSelect.value;
  const target = targetSelect.value;
  
  if (!target) {
    showMessage('Please select a target to export', 'error');
    return;
  }
  
  showMessage('Exporting...', 'info');
  exportBtn.disabled = true;
  exportBtn.innerHTML = '📦 Exporting<span class="loading"></span>';
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab?.id) {
      throw new Error('No active tab found');
    }

    // Ensure content script is injected
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
    } catch (e) {
      // Content script might already be injected, that's okay
      console.log('[MeshGrab] Content script injection note:', e.message);
    }

    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'export',
      format: format,
      target: target
    });
    
    if (response.error) {
      throw new Error(response.error);
    }
    
    if (response.downloadUrl) {
      // Download the exported file
      let filename;
      
      // If it's a direct model download, use original name
      if (target.startsWith('model-')) {
        const modelIndex = parseInt(target.split('-')[1]);
        const model = sceneData.models[modelIndex];
        if (model && model.url) {
          filename = model.url.split('/').pop().split('?')[0];
        } else {
          filename = `model-${Date.now()}.${format}`;
        }
      } else {
        filename = `meshgrab-export-${Date.now()}.${format}`;
      }
      
      await chrome.downloads.download({
        url: response.downloadUrl,
        filename: filename,
        saveAs: true
      });
      
      // Different message for direct downloads vs exports
      if (target.startsWith('model-')) {
        showMessage(`✓ Downloaded ${filename} successfully!`, 'success');
      } else {
        showMessage(`✓ Exported successfully as ${format.toUpperCase()}!`, 'success');
      }
    } else {
      throw new Error('No download URL received');
    }
    
  } catch (error) {
    console.error('Export error:', error);
    showMessage(`Export failed: ${error.message}`, 'error');
  } finally {
    exportBtn.disabled = false;
    exportBtn.innerHTML = '📦 Export Model';
  }
}

// Show message to user
function showMessage(text, type = 'info') {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  messageEl.style.display = 'block';
  
  if (type === 'success') {
    setTimeout(() => {
      messageEl.style.display = 'none';
    }, 3000);
  }
}

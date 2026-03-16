document.addEventListener('DOMContentLoaded', () => {
  const modelInput = document.getElementById('modelInput');
  const saveBtn = document.getElementById('saveBtn');
  const statusMessage = document.getElementById('statusMessage');

  // Load existing settings
  chrome.storage.local.get({
    ollamaModel: 'llama3'
  }, (items) => {
    modelInput.value = items.ollamaModel;
  });

  // Save changes
  saveBtn.addEventListener('click', () => {
    const model = modelInput.value.trim() || 'llama3';
    
    chrome.storage.local.set({
      ollamaModel: model
    }, () => {
      // Update status to let user know options were saved.
      statusMessage.style.display = 'block';
      setTimeout(() => {
        statusMessage.style.display = 'none';
      }, 2000);
    });
  });
});

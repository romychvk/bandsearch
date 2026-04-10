const queryInput = document.getElementById('query');

document.querySelectorAll('button[data-platform]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const query = queryInput.value.trim();
    if (!query) {
      queryInput.focus();
      return;
    }
    chrome.runtime.sendMessage({
      action: 'search',
      platform: btn.dataset.platform,
      query,
    });
  });
});

// Enter key searches Bandcamp by default
queryInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const query = queryInput.value.trim();
    if (!query) return;
    chrome.runtime.sendMessage({
      action: 'search',
      platform: 'bandcamp',
      query,
    });
  }
});

document.getElementById('options-link').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

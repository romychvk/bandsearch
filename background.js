const SEARCH_URLS = {
  bandcamp: (q) => `https://bandcamp.com/search?q=${encodeURIComponent(q)}&item_type=a`,
  youtube: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  spotify: (q) => `https://open.spotify.com/search/${encodeURIComponent(q)}`,
};

const DEFAULT_STRIP_WORDS = ['Review', 'Album Review', 'review', 'album review'];

function applyStripRule(text, rule) {
  const match = rule.match(/^\/(.+)\/([gimsuy]*)$/);
  if (match) {
    return text.replace(new RegExp(match[1], match[2] || 'g'), '');
  }
  return text.replaceAll(rule, '');
}

function cleanQuery(text) {
  return chrome.storage.sync.get({ stripWords: DEFAULT_STRIP_WORDS }).then(({ stripWords }) => {
    let cleaned = text;
    for (const word of stripWords) {
      cleaned = applyStripRule(cleaned, word);
    }
    // Replace dashes (en-dash, em-dash, hyphen) with spaces, collapse whitespace
    cleaned = cleaned.replace(/[\u2013\u2014\u2012-]/g, ' ').replace(/\s+/g, ' ').trim();
    return cleaned;
  });
}

// Create context menu items on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'search-parent',
    title: 'BandSearch',
    contexts: ['selection'],
  });

  chrome.contextMenus.create({
    id: 'search-bandcamp',
    parentId: 'search-parent',
    title: 'Search Bandcamp for "%s"',
    contexts: ['selection'],
  });

  chrome.contextMenus.create({
    id: 'search-youtube',
    parentId: 'search-parent',
    title: 'Search YouTube for "%s"',
    contexts: ['selection'],
  });

  chrome.contextMenus.create({
    id: 'search-spotify',
    parentId: 'search-parent',
    title: 'Search Spotify for "%s"',
    contexts: ['selection'],
  });
});

chrome.contextMenus.onClicked.addListener(async (info) => {
  const platform = info.menuItemId.replace('search-', '');
  const urlFn = SEARCH_URLS[platform];
  if (!urlFn) return;

  const query = await cleanQuery(info.selectionText);
  chrome.tabs.create({ url: urlFn(query) });
});

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === 'search') {
    const platform = message.platform || 'bandcamp';
    const urlFn = SEARCH_URLS[platform];
    if (!urlFn) return;

    cleanQuery(message.query).then((query) => {
      chrome.tabs.create({ url: urlFn(query) });
      sendResponse({ ok: true });
    });
    return true; // async response
  }
});

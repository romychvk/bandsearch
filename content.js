const DEFAULT_RULES = [
  {
    urlPattern: '*angrymetalguy.com*',
    cssSelector: 'h1.entry-title',
    stripWords: ['Review'],
  },
  {
    urlPattern: '*metalinjection.net*',
    cssSelector: 'h1.entry-title',
    stripWords: ['Album Review:', 'Review'],
  },
  {
    urlPattern: '*invisibleoranges.com*',
    cssSelector: 'h1.post-title, h1.entry-title',
    stripWords: ['Review'],
  },
  {
    urlPattern: '*rutracker.org/forum/viewtopic*',
    cssSelector: '#topic-title',
    stripWords: ['/^\\([^)]+\\)\\s*/', '/\\s*-\\s*\\d{4},.*/'],
  },
];

const BUTTON_STYLE = `
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 8px;
  padding: 4px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #f06a28;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  vertical-align: middle;
  line-height: 1.4;
`;

const SECONDARY_STYLE = `
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 4px;
  padding: 4px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background: #555;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  text-decoration: none;
  vertical-align: middle;
  line-height: 1.4;
`;

function matchesPattern(url, pattern) {
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  return new RegExp(escaped, 'i').test(url);
}

function applyStripRule(text, rule) {
  // If wrapped in /.../, treat as regex
  const match = rule.match(/^\/(.+)\/([gimsuy]*)$/);
  if (match) {
    return text.replace(new RegExp(match[1], match[2] || 'g'), '');
  }
  return text.replaceAll(rule, '');
}

function stripText(text, words) {
  let cleaned = text;
  for (const word of words) {
    cleaned = applyStripRule(cleaned, word);
  }
  // Replace dashes (en-dash, em-dash, hyphen) with spaces, collapse whitespace
  return cleaned.replace(/[\u2013\u2014\u2012-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function createSearchButton(label, style, platform, query) {
  const btn = document.createElement('button');
  btn.textContent = label;
  btn.setAttribute('style', style);
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    chrome.runtime.sendMessage({ action: 'search', platform, query });
  });
  return btn;
}

function injectButtons(rule) {
  const el = document.querySelector(rule.cssSelector);
  if (!el) return;

  const rawText = el.textContent.trim();
  const query = stripText(rawText, rule.stripWords || []);
  if (!query) return;

  // Don't inject twice
  if (el.querySelector('.bc-search-buttons')) return;

  const container = document.createElement('span');
  container.className = 'bc-search-buttons';
  container.setAttribute('style', 'white-space: nowrap;');

  container.appendChild(createSearchButton('🔍 Bandcamp', BUTTON_STYLE, 'bandcamp', query));
  container.appendChild(createSearchButton('YT', SECONDARY_STYLE, 'youtube', query));
  container.appendChild(createSearchButton('Spotify', SECONDARY_STYLE, 'spotify', query));

  el.appendChild(container);
}

async function init() {
  const { rules } = await chrome.storage.sync.get({ rules: DEFAULT_RULES });
  const url = window.location.href;

  for (const rule of rules) {
    if (matchesPattern(url, rule.urlPattern)) {
      injectButtons(rule);
      break;
    }
  }
}

init();

const DEFAULT_STRIP_WORDS = ['Review', 'Album Review', 'review', 'album review'];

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
];

const rulesContainer = document.getElementById('rules-container');
const globalStripInput = document.getElementById('global-strip');
const statusEl = document.getElementById('status');

function createRuleElement(rule = { urlPattern: '', cssSelector: '', stripWords: [] }) {
  const div = document.createElement('div');
  div.className = 'rule';
  div.innerHTML = `
    <button class="remove-btn" title="Remove rule">&times;</button>
    <div class="field">
      <label>URL Pattern</label>
      <input type="text" class="url-pattern" value="${escapeHtml(rule.urlPattern)}" placeholder="*example.com/blog*">
    </div>
    <div class="field">
      <label>CSS Selector for Title</label>
      <input type="text" class="css-selector" value="${escapeHtml(rule.cssSelector)}" placeholder="h1.entry-title">
    </div>
    <div class="field">
      <label>Extra Strip Words (comma-separated, in addition to global)</label>
      <input type="text" class="strip-words" value="${escapeHtml((rule.stripWords || []).join(', '))}" placeholder="EP Review, by">
    </div>
  `;
  div.querySelector('.remove-btn').addEventListener('click', () => div.remove());
  return div;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function getRulesFromDOM() {
  return [...rulesContainer.querySelectorAll('.rule')].map((div) => ({
    urlPattern: div.querySelector('.url-pattern').value.trim(),
    cssSelector: div.querySelector('.css-selector').value.trim(),
    stripWords: div.querySelector('.strip-words').value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  })).filter((r) => r.urlPattern && r.cssSelector);
}

function showStatus() {
  statusEl.classList.add('visible');
  setTimeout(() => statusEl.classList.remove('visible'), 2000);
}

// Load settings
chrome.storage.sync.get({ rules: DEFAULT_RULES, stripWords: DEFAULT_STRIP_WORDS }, (data) => {
  globalStripInput.value = data.stripWords.join(', ');
  for (const rule of data.rules) {
    rulesContainer.appendChild(createRuleElement(rule));
  }
});

// Add rule
document.getElementById('add-rule').addEventListener('click', () => {
  rulesContainer.appendChild(createRuleElement());
  const inputs = rulesContainer.querySelectorAll('.rule:last-child input');
  if (inputs.length) inputs[0].focus();
});

// Save
document.getElementById('save').addEventListener('click', () => {
  const rules = getRulesFromDOM();
  const stripWords = globalStripInput.value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  chrome.storage.sync.set({ rules, stripWords }, () => {
    showStatus();
  });
});

// Reset
document.getElementById('reset').addEventListener('click', () => {
  if (!confirm('Reset all settings to defaults?')) return;

  rulesContainer.innerHTML = '';
  for (const rule of DEFAULT_RULES) {
    rulesContainer.appendChild(createRuleElement(rule));
  }
  globalStripInput.value = DEFAULT_STRIP_WORDS.join(', ');

  chrome.storage.sync.set({ rules: DEFAULT_RULES, stripWords: DEFAULT_STRIP_WORDS }, () => {
    showStatus();
  });
});

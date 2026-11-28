let enabled = true;
let combo = { ctrl: true, shift: true, alt: false, meta: false, code: 'KeyV' };

function load() {
  chrome.storage.sync.get({ enabled, combo }, (v) => {
    enabled = v.enabled;
    combo = v.combo;
  });
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;
  if (changes.enabled) enabled = changes.enabled.newValue;
  if (changes.combo) combo = changes.combo.newValue;
});
load();

function comboMatches(e) {
  if (!!e.ctrlKey !== !!combo.ctrl) return false;
  if (!!e.shiftKey !== !!combo.shift) return false;
  if (!!e.altKey !== !!combo.alt) return false;
  if (!!e.metaKey !== !!combo.meta) return false;
  return e.code === combo.code;
}

document.addEventListener('keydown', (e) => {
  if (!enabled || e.repeat || !comboMatches(e)) return;
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  e.preventDefault();
  chrome.runtime.sendMessage({ type: 'qip-drop' }).catch(() => {});
}, true);

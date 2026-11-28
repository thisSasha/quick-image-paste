const $ = (id) => document.getElementById(id);
const toggle = $('toggle');
const stateTitle = $('state-title');
const keys = $('keys');
const hint = $('hint');
const i18n = chrome.i18n.getMessage;

const NAMES = { Control: 'Ctrl', Shift: 'Shift', Alt: 'Alt', Meta: 'Win' };

function comboText(c) {
  const parts = [];
  if (c.ctrl) parts.push(NAMES.Control);
  if (c.shift) parts.push(NAMES.Shift);
  if (c.alt) parts.push(NAMES.Alt);
  if (c.meta) parts.push(NAMES.Meta);
  parts.push(c.code.replace(/^Key|^Digit/, ''));
  return parts.join(' + ');
}

function setToggle(on) {
  toggle.setAttribute('aria-checked', String(on));
  toggle.dataset.on = String(on);
  stateTitle.textContent = i18n(on ? 'toggle_on' : 'toggle_off');
}

function saveEnabled(on) {
  setToggle(on);
  chrome.storage.sync.set({ enabled: on });
}

chrome.storage.sync.get({ enabled: true, combo: null }, ({ enabled: on, combo: c }) => {
  setToggle(on);
  current = c || { ctrl: true, shift: true, alt: false, meta: false, code: 'KeyV' };
  keys.textContent = comboText(current);
});

toggle.addEventListener('click', () => saveEnabled(toggle.dataset.on !== 'true'));
toggle.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    saveEnabled(toggle.dataset.on !== 'true');
  }
});

let listening = false;
let current = null;

function stopListening() {
  listening = false;
  keys.classList.remove('listening');
  hint.classList.add('hidden');
  keys.textContent = comboText(current);
}

keys.addEventListener('click', () => {
  if (listening) return stopListening();
  listening = true;
  keys.classList.add('listening');
  hint.classList.remove('hidden');
  hint.textContent = i18n('listening');
  keys.textContent = '···';
});

document.addEventListener('keydown', (e) => {
  if (!listening) return;
  e.preventDefault();
  e.stopPropagation();

  if (e.key === 'Escape') return stopListening();
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;

  current = { ctrl: e.ctrlKey, shift: e.shiftKey, alt: e.altKey, meta: e.metaKey, code: e.code };
  chrome.storage.sync.set({ combo: current });
  stopListening();
}, true);

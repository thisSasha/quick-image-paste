chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === 'qip-drop' && sender.tab && sender.tab.id != null) {
    chrome.scripting.executeScript({
      target: { tabId: sender.tab.id, allFrames: true },
      world: 'MAIN',
      func: mainDrop,
    }).catch(() => {});
  }
});

function mainDrop() {
  if (!window.__qipTracking) {
    window.__qipTracking = true;
    window.__qipX = -1;
    window.__qipY = -1;
    document.addEventListener('mousemove', (e) => {
      window.__qipX = e.clientX;
      window.__qipY = e.clientY;
    }, { passive: true });
  }
  const mx = window.__qipX ?? -1;
  const my = window.__qipY ?? -1;

  (async () => {
    let file;
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const type = item.types.find((t) => t.startsWith('image/'));
        if (!type) continue;
        const blob = await item.getType(type);
        const ext = (type.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '');
        file = new File([blob], 'clipboard-' + Date.now() + '.' + ext, { type });
        break;
      }
    } catch {
      return;
    }
    if (!file) return;

    const el = document.elementFromPoint(mx, my) || document.body;
    const dt = new DataTransfer();
    dt.items.add(file);
    const opts = {
      bubbles: true, cancelable: true, composed: true, dataTransfer: dt,
      clientX: mx, clientY: my, screenX: mx, screenY: my,
    };
    for (const type of ['dragenter', 'dragover', 'drop']) {
      el.dispatchEvent(new DragEvent(type, opts));
    }
  })();
}

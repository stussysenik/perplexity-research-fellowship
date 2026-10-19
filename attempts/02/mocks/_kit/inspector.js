(() => {
  const NS = 'mockfb';
  const storeKey = () => `${NS}:${location.pathname}`;
  let on = false;
  let selected = null;
  let prevOutline = '';

  const ui = document.createElement('div');
  ui.dataset.inspectorUi = '1';
  ui.innerHTML = `
    <button data-inspector-ui="1" id="${NS}-toggle" style="position:fixed;left:12px;bottom:12px;z-index:2147483647;font:12px monospace;padding:6px 10px;background:#000;color:#fff;border:0;cursor:pointer">inspector · off</button>
    <div id="${NS}-panel" style="display:none;position:fixed;top:0;right:0;bottom:0;width:320px;z-index:2147483646;background:#fff;border-left:1px solid #000;overflow:auto;padding:14px;font:13px monospace;box-sizing:border-box">
      <div style="font-weight:700;margin-bottom:4px">anchor</div>
      <div id="${NS}-anchor" style="white-space:pre-wrap;margin-bottom:12px">select an element</div>
      <textarea id="${NS}-comment" data-inspector-ui="1" style="width:100%;height:110px;box-sizing:border-box;border:1px solid #000;font:13px monospace;padding:6px" placeholder="your comment on this anchor"></textarea>
      <div style="margin-top:8px;display:flex;gap:8px">
        <button data-inspector-ui="1" id="${NS}-save" style="font:12px monospace;padding:6px 10px;border:1px solid #000;background:#fff;cursor:pointer">save</button>
        <button data-inspector-ui="1" id="${NS}-del" style="font:12px monospace;padding:6px 10px;border:1px solid #000;background:#fff;cursor:pointer">remove</button>
      </div>
      <div style="margin:16px 0 4px;font-weight:700">verdict set · copy this to the agent</div>
      <textarea id="${NS}-export" data-inspector-ui="1" readonly style="width:100%;height:180px;box-sizing:border-box;border:1px solid #000;font:12px monospace;padding:6px"></textarea>
      <button data-inspector-ui="1" id="${NS}-refresh" style="margin-top:8px;font:12px monospace;padding:6px 10px;border:1px solid #000;background:#fff;cursor:pointer">refresh verdict set</button>
    </div>`;
  document.documentElement.appendChild(ui);

  const toggle = ui.querySelector(`#${NS}-toggle`);
  const panel = ui.querySelector(`#${NS}-panel`);
  const anchorBox = ui.querySelector(`#${NS}-anchor`);
  const commentBox = ui.querySelector(`#${NS}-comment`);
  const exportBox = ui.querySelector(`#${NS}-export`);

  const comments = (() => {
    try { return JSON.parse(localStorage.getItem(storeKey()) || '{}'); } catch { return {}; }
  })();
  const persist = () => { try { localStorage.setItem(storeKey(), JSON.stringify(comments)); } catch {} };

  const shortAnchor = (el) => {
    let e = el;
    while (e && e !== document.documentElement) {
      if (e.dataset && e.dataset.fb) return e.dataset.fb;
      e = e.parentElement;
    }
    const path = [];
    let n = el;
    while (n && n !== document.documentElement) {
      let i = 1;
      for (let s = n.previousElementSibling; s; s = s.previousElementSibling) i++;
      path.unshift(`${n.tagName.toLowerCase()}[${i}]`);
      n = n.parentElement;
    }
    return path.join(' > ');
  };

  const fullPath = (el) => {
    const path = [];
    let n = el;
    while (n && n !== document.documentElement) {
      const name = n.dataset && n.dataset.fb ? `#${n.dataset.fb}` : n.tagName.toLowerCase();
      let i = 1;
      for (let s = n.previousElementSibling; s; s = s.previousElementSibling) i++;
      path.unshift(`${name}[${i}]`);
      n = n.parentElement;
    }
    return path.join(' > ');
  };

  const refreshExport = () => {
    exportBox.value = JSON.stringify(Object.entries(comments).map(([anchor, comment]) => ({ anchor, comment })), null, 1);
  };

  const outline = (el, style) => {
    el.style.outline = style;
    el.style.outlineOffset = '2px';
  };

  const select = (el) => {
    if (selected) { selected.style.outline = prevOutline; selected.style.outlineOffset = ''; }
    selected = el;
    prevOutline = el.style.outline;
    outline(el, '2px solid #000');
    const key = shortAnchor(el);
    anchorBox.textContent = key + '\n' + fullPath(el);
    commentBox.value = comments[key] || '';
    panel.style.display = 'block';
  };

  toggle.addEventListener('click', () => {
    on = !on;
    toggle.textContent = `inspector · ${on ? 'on' : 'off'}`;
    if (!on) {
      panel.style.display = 'none';
      if (selected) { selected.style.outline = prevOutline; selected.style.outlineOffset = ''; selected = null; }
      ui.style.pointerEvents = '';
      ui.style.opacity = '';
    } else {
      refreshExport();
      ui.style.pointerEvents = 'none';
      toggle.style.pointerEvents = 'auto';
      panel.style.pointerEvents = 'auto';
    }
  });

  const cvMode = () => (document.documentElement.dataset.mockcvMode || '');

  document.addEventListener('mouseover', (e) => {
    if (!on || selected === e.target || cvMode() === 'move' || e.target.closest(`[data-inspector-ui], #${NS}-panel`)) return;
    e.target.style.outline = '1px dashed #000';
    e.target.style.outlineOffset = '2px';
  }, true);

  document.addEventListener('mouseout', (e) => {
    if (!on || selected === e.target || e.target.closest(`[data-inspector-ui], #${NS}-panel`)) return;
    e.target.style.outline = '';
    e.target.style.outlineOffset = '';
  }, true);

  document.addEventListener('click', (e) => {
    if (!on) return;
    if (e.target.closest('[data-inspector-ui]')) return;
    if (['move', 'text', 'measure'].includes(cvMode())) return;
    e.preventDefault();
    e.stopPropagation();
    select(e.target);
  }, true);

  ui.querySelector(`#${NS}-save`).addEventListener('click', () => {
    if (!selected) return;
    const key = shortAnchor(selected);
    const v = commentBox.value.trim();
    if (v) comments[key] = v; else delete comments[key];
    persist();
    refreshExport();
  });

  ui.querySelector(`#${NS}-del`).addEventListener('click', () => {
    if (!selected) return;
    delete comments[shortAnchor(selected)];
    commentBox.value = '';
    persist();
    refreshExport();
  });

  ui.querySelector(`#${NS}-refresh`).addEventListener('click', refreshExport);

  const tip = document.createElement('div');
  tip.id = NS + '-tip';
  tip.dataset.inspectorUi = '1';
  tip.style.cssText = 'display:none;position:fixed;z-index:2147483647;background:#000;color:#fff;font:12px monospace;padding:3px 8px;pointer-events:none;white-space:nowrap';
  document.documentElement.appendChild(tip);
  document.addEventListener('mousemove', (e) => {
    const el = e.target.closest && e.target.closest('[data-fb]');
    if (el) {
      tip.textContent = '⌖ ' + el.dataset.fb;
      tip.style.left = (e.clientX + 12) + 'px';
      tip.style.top = (e.clientY + 12) + 'px';
      tip.style.display = 'block';
    } else {
      tip.style.display = 'none';
    }
  });
})();

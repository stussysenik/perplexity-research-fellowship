(() => {
  const NS = 'mockcv';
  const html = document.documentElement;
  const cfg = window.KIT_CANVAS || {};
  const storeKey = () => `${NS}:${location.pathname}`;
  const state = { moves: {}, texts: {} };
  try { Object.assign(state, JSON.parse(localStorage.getItem(storeKey()) || '{}')); } catch {}
  const persist = () => { try { localStorage.setItem(storeKey(), JSON.stringify(state)); } catch {} };

  const tagPath = (el) => {
    const parts = [];
    let n = el;
    while (n && n !== html) {
      let i = 1;
      for (let s = n.previousElementSibling; s; s = s.previousElementSibling) i++;
      parts.unshift(`${n.tagName.toLowerCase()}[${i}]`);
      n = n.parentElement;
    }
    return parts.join(' > ');
  };

  window.KITanchor = window.KITanchor || ((el) => {
    let e = el;
    while (e && e !== html) {
      if (e.dataset && e.dataset.fb) return e.dataset.fb;
      e = e.parentElement;
    }
    return tagPath(el);
  });
  window.KITfullPath = window.KITfullPath || ((el) => {
    const parts = [];
    let n = el;
    while (n && n !== html) {
      const name = n.dataset && n.dataset.fb ? `#${n.dataset.fb}` : n.tagName.toLowerCase();
      let i = 1;
      for (let s = n.previousElementSibling; s; s = s.previousElementSibling) i++;
      parts.unshift(`${name}[${i}]`);
      n = n.parentElement;
    }
    return parts.join(' > ');
  });

  const relChain = (root, el) => {
    const c = [];
    let n = el;
    while (n && n !== root && n !== html) {
      let i = 1;
      for (let s = n.previousElementSibling; s; s = s.previousElementSibling) i++;
      c.unshift(`${n.tagName.toLowerCase()}[${i}]`);
      n = n.parentElement;
    }
    return c.join('>');
  };

  const keyFor = (el) => (el.dataset && el.dataset.fb ? el.dataset.fb : `${window.KITanchor(el)}::${relChain(document.querySelector(`[data-fb="${window.KITanchor(el)}"]`) || html, el)}`);
  const step = () => +((ui.querySelector(`#${NS}-step`) || {}).value || cfg.step || 8);

  const ui = document.createElement('div');
  ui.dataset.inspectorUi = '1';
  ui.innerHTML = `
    <button data-inspector-ui="1" id="${NS}-toggle" style="position:fixed;left:12px;bottom:92px;z-index:2147483647;font:12px monospace;padding:6px 10px;background:#fff;color:#000;border:1px solid #000;cursor:pointer">canvas · off</button>
    <div id="${NS}-panel" style="display:none;position:fixed;top:0;right:0;bottom:0;width:340px;z-index:2147483645;background:#fff;border-left:1px solid #000;overflow:auto;padding:14px;font:13px monospace;box-sizing:border-box">
      <div style="font-weight:700;margin-bottom:8px">canvas</div>
      <div id="${NS}-modes" style="display:flex;gap:6px;margin-bottom:12px"></div>
      <div id="${NS}-switches" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px"></div>
      <label style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">snap step
        <input data-inspector-ui="1" id="${NS}-step" type="range" min="2" max="40" step="2" value="${cfg.step || 8}" style="width:160px;accent-color:#000" aria-label="snap step">
      </label>
      <div id="${NS}-readout" style="margin-bottom:14px;font-variant-numeric:tabular-nums;min-height:16px"></div>
      <div style="font-weight:700;margin-bottom:6px">edits on this file</div>
      <div id="${NS}-counts" style="font-size:12px;margin-bottom:10px"></div>
      <button data-inspector-ui="1" id="${NS}-clear" style="font:12px monospace;padding:5px 10px;border:1px solid #000;background:#fff;cursor:pointer">clear moves + text</button>
    </div>`;
  html.appendChild(ui);

  const readout = ui.querySelector(`#${NS}-readout`);
  const counts = ui.querySelector(`#${NS}-counts`);
  const countUpd = () => { counts.textContent = `${Object.keys(state.moves).length} moved · ${Object.keys(state.texts).length} edited`; };
  countUpd();

  let mode = 'select';
  const modeRow = ui.querySelector(`#${NS}-modes`);
  const hints = { select: 'pick nothing · plain page', move: 'pick, then drag or arrows', text: 'double-click text to edit', measure: 'drag to measure' };
  ['select', 'move', 'text', 'measure'].forEach((m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.inspectorUi = '1';
    b.id = `${NS}-m-${m}`;
    b.textContent = m;
    b.setAttribute('aria-pressed', String(m === 'select'));
    b.style.cssText = 'font:12px monospace;padding:5px 10px;border:1px solid #000;background:#fff;cursor:pointer';
    if (m === 'select') { b.style.background = '#000'; b.style.color = '#fff'; }
    b.addEventListener('click', () => {
      mode = m;
      if (m === 'select') delete html.dataset.mockcvMode; else html.dataset.mockcvMode = m;
      [...modeRow.children].forEach((x) => {
        const on = x === b;
        x.setAttribute('aria-pressed', String(on));
        x.style.background = on ? '#000' : '#fff';
        x.style.color = on ? '#fff' : '#000';
      });
      readout.textContent = hints[m];
    });
    modeRow.appendChild(b);
  });
  readout.textContent = hints.select;

  const mkSwitch = (id, label, cb) => {
    const l = document.createElement('label');
    l.style.cssText = 'display:flex;gap:8px;align-items:center;cursor:pointer';
    l.innerHTML = `<input data-inspector-ui="1" type="checkbox" id="${id}" aria-label="${label}"> ${label}`;
    const i = l.querySelector('input');
    i.addEventListener('change', () => cb(i.checked));
    ui.querySelector(`#${NS}-switches`).appendChild(l);
  };

  const gridBox = document.createElement('div');
  gridBox.id = `${NS}-grid`;
  gridBox.style.cssText = 'position:fixed;inset:0;z-index:2147483643;pointer-events:none;display:none';
  html.appendChild(gridBox);
  const gridPaint = () => {
    const s = step();
    gridBox.style.backgroundImage = [
      `repeating-linear-gradient(to right, rgba(0,0,0,.10) 0 1px, transparent 1px ${s}px)`,
      `repeating-linear-gradient(to bottom, rgba(0,0,0,.10) 0 1px, transparent 1px ${s}px)`,
      `repeating-linear-gradient(to right, rgba(0,0,0,.28) 0 1px, transparent 1px ${s * 10}px)`,
      `repeating-linear-gradient(to bottom, rgba(0,0,0,.28) 0 1px, transparent 1px ${s * 10}px)`,
    ].join(',');
  };
  gridPaint();
  ui.querySelector(`#${NS}-step`).addEventListener('input', gridPaint);
  let gridOn = false;
  mkSwitch(`${NS}-grid-on`, 'grid', (on) => { gridOn = on; gridBox.style.display = on ? 'block' : 'none'; });

  const rx = document.createElement('div');
  const ry = document.createElement('div');
  rx.id = `${NS}-ruler-x`;
  ry.id = `${NS}-ruler-y`;
  rx.style.cssText = 'position:fixed;left:0;right:0;top:0;height:20px;z-index:2147483644;background:#fff;border-bottom:1px solid rgba(0,0,0,.25);display:none;overflow:hidden;pointer-events:none';
  ry.style.cssText = 'position:fixed;left:0;top:0;bottom:0;width:20px;z-index:2147483644;background:#fff;border-right:1px solid rgba(0,0,0,.25);display:none;overflow:hidden;pointer-events:none';
  html.append(rx, ry);
  const paintRulers = () => [rx, ry].forEach((r) => {
    r.querySelectorAll('div').forEach((x) => x.remove());
    const f = document.createDocumentFragment();
    const horiz = r === rx;
    const span = horiz ? innerWidth : innerHeight;
    for (let v = 0; v <= span; v += 10) {
      const t = document.createElement('div');
      const pos = `${v}px`;
      t.style.cssText = `position:absolute;${horiz ? `left:${pos};top:0;height:${v % 50 ? 6 : 12}px;width:1px` : `top:${pos};left:0;width:${v % 50 ? 6 : 12}px;height:1px`};background:rgba(0,0,0,.4)`;
      f.appendChild(t);
      if (v % 50 === 0 && v) {
        const l = document.createElement('div');
        l.textContent = v;
        l.style.cssText = `position:absolute;font:9px monospace;color:rgba(0,0,0,.55);${horiz ? `left:${v + 2}px;top:2px` : `top:${v + 2}px;left:3px`}`;
        f.appendChild(l);
      }
    }
    r.appendChild(f);
  });
  paintRulers();
  mkSwitch(`${NS}-rulers-on`, 'rulers', (on) => {
    rx.style.display = on ? 'block' : 'none';
    ry.style.display = on ? 'block' : 'none';
    if (on) paintRulers();
  });

  let snapOn = true;
  mkSwitch(`${NS}-snap-on`, 'snap', (on) => { snapOn = on; });

  let selected = null;
  let drag = null;
  let meas = null;

  const pick = (el) => {
    if (selected) { selected.style.outline = ''; selected.style.outlineOffset = ''; }
    selected = el;
    el.style.outline = '2px solid #000';
    el.style.outlineOffset = '2px';
    readout.textContent = `picked ${window.KITfullPath(el)}`;
  };

  const measBox = document.createElement('div');
  const measChip = document.createElement('div');
  measBox.id = `${NS}-meas`;
  measChip.id = `${NS}-meas-chip`;
  measBox.style.cssText = 'position:fixed;z-index:2147483643;pointer-events:none;display:none;border:1px solid #000;background:rgba(0,0,0,.05)';
  measChip.style.cssText = 'position:absolute;left:0;top:-22px;white-space:nowrap;font:11px monospace;background:#000;color:#fff;padding:2px 6px';
  measBox.appendChild(measChip);
  html.appendChild(measBox);

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-inspector-ui]')) return;
    if (mode !== 'move') return;
    e.preventDefault();
    e.stopPropagation();
    pick(e.target.closest('[data-fb]') || e.target);
  }, true);

  document.addEventListener('mousedown', (e) => {
    if (e.target.closest('[data-inspector-ui]')) return;
    if (mode === 'measure') {
      meas = { sx: e.clientX, sy: e.clientY };
      e.preventDefault();
    }
    if (mode !== 'move' || !selected || !selected.contains(e.target)) return;
    e.preventDefault();
    const a = window.KITanchor(selected);
    const m = state.moves[a] || { x: 0, y: 0 };
    drag = { el: selected, a, sx: e.clientX, sy: e.clientY, ox: m.x || 0, oy: m.y || 0 };
  }, true);

  document.addEventListener('mousemove', (e) => {
    if (mode === 'measure' && meas) {
      const dx = e.clientX - meas.sx;
      const dy = e.clientY - meas.sy;
      const x = Math.min(meas.sx, e.clientX);
      const y = Math.min(meas.sy, e.clientY);
      measBox.style.display = 'block';
      measBox.style.left = x + 'px';
      measBox.style.top = y + 'px';
      measBox.style.width = Math.abs(dx) + 'px';
      measBox.style.height = Math.abs(dy) + 'px';
      measChip.textContent = `Δ ${Math.abs(dx)} × ${Math.abs(dy)}`;
    }
    if (drag) {
      let dx = drag.ox + (e.clientX - drag.sx);
      let dy = drag.oy + (e.clientY - drag.sy);
      if (snapOn) {
        dx = Math.round(dx / step()) * step();
        dy = Math.round(dy / step()) * step();
      }
      drag.el.style.transform = `translate(${dx}px, ${dy}px)`;
      drag.cur = { x: dx, y: dy };
      readout.textContent = `moved ${dx} × ${dy}`;
    }
  }, true);

  document.addEventListener('mouseup', () => {
    if (drag) {
      if (drag.cur) { state.moves[drag.a] = drag.cur; persist(); countUpd(); }
      drag = null;
    }
    if (meas) meas = null;
  }, true);

  document.addEventListener('keydown', (e) => {
    if (mode !== 'move' || !selected) return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const a = window.KITanchor(selected);
    const cur = state.moves[a] || { x: 0, y: 0 };
    const d = (e.shiftKey ? 10 : 1) * step();
    cur.x += e.key === 'ArrowRight' ? d : e.key === 'ArrowLeft' ? -d : 0;
    cur.y += e.key === 'ArrowDown' ? d : e.key === 'ArrowUp' ? -d : 0;
    selected.style.transform = `translate(${cur.x}px, ${cur.y}px)`;
    state.moves[a] = cur;
    persist();
    countUpd();
    readout.textContent = `moved ${cur.x} × ${cur.y}`;
  });

  document.addEventListener('dblclick', (e) => {
    if (e.target.closest('[data-inspector-ui]')) return;
    const el = e.target;
    if (el.isContentEditable) return;
    if (el.children.length) { readout.textContent = 'not a text leaf — pick a leaf'; return; }
    e.preventDefault();
    e.stopPropagation();
    el.contentEditable = 'true';
    el.focus();
    const done = () => {
      el.contentEditable = 'false';
      state.texts[keyFor(el)] = el.textContent;
      persist();
      countUpd();
      el.removeEventListener('blur', done);
    };
    el.addEventListener('blur', done);
  }, true);

  ui.querySelector(`#${NS}-clear`).addEventListener('click', () => {
    state.moves = {};
    state.texts = {};
    persist();
    countUpd();
    location.reload();
  });

  ui.querySelector(`#${NS}-toggle`).addEventListener('click', () => {
    const open = ui.querySelector(`#${NS}-panel`).style.display === 'none';
    ui.querySelector(`#${NS}-panel`).style.display = open ? 'block' : 'none';
    ui.querySelector(`#${NS}-toggle`).textContent = `canvas · ${open ? 'on' : 'off'}`;
  });

  for (const [a, m] of Object.entries(state.moves)) {
    const t = document.querySelector(`[data-fb="${a}"]`);
    if (t) t.style.transform = `translate(${m.x}px, ${m.y}px)`;
  }
  for (const [k, v] of Object.entries(state.texts)) {
    if (!k.includes('::')) {
      const t = document.querySelector(`[data-fb="${k}"]`);
      if (t) t.textContent = v;
      continue;
    }
    const [base, rel] = k.split('::');
    const baseEl = document.querySelector(`[data-fb="${base}"]`);
    if (!baseEl) continue;
    let node = baseEl;
    for (const part of rel.split('>')) {
      const m = part.match(/^([a-z]+)\[(\d+)\]$/);
      node = m ? node.children[+m[2] - 1] : null;
      if (!node) break;
    }
    if (node) node.textContent = v;
  }
})();

(() => {
  const NS = 'mockhud';
  const vars = {};
  const attrs = {};
  const cfg = window.KIT_HUD || { sliders: [], toggles: [] };
  const storeKey = () => `${NS}:${location.pathname}`;

  const save = () => {
    try { localStorage.setItem(storeKey(), JSON.stringify({ vars, attrs })); } catch {}
  };

  const apply = () => {
    const root = document.documentElement;
    for (const s of cfg.sliders) {
      const v = vars[s.cssVar];
      if (v != null) root.style.setProperty(s.cssVar, v + (s.unit || ''));
    }
    for (const t of cfg.toggles) {
      const v = attrs[t.attr];
      if (v != null) root.dataset[t.attr] = v;
    }
  };
  try {
    const s = JSON.parse(localStorage.getItem(storeKey()) || 'null');
    if (s) { Object.assign(vars, s.vars || {}); Object.assign(attrs, s.attrs || {}); }
  } catch {}

  const ui = document.createElement('div');
  ui.dataset.inspectorUi = '1';
  ui.innerHTML = `
    <button data-inspector-ui="1" id="${NS}-toggle" style="position:fixed;left:12px;bottom:52px;z-index:2147483647;font:12px monospace;padding:6px 10px;background:#fff;color:#000;border:1px solid #000;cursor:pointer">hud · off</button>
    <div id="${NS}-panel" style="display:none;position:fixed;top:0;right:0;bottom:0;width:340px;z-index:2147483645;background:#fff;border-left:1px solid #000;overflow:auto;padding:14px;font:13px monospace;box-sizing:border-box">
      <div style="font-weight:700;margin-bottom:10px">coordinates</div>
      <div id="${NS}-sliders"></div>
      <div style="font-weight:700;margin:14px 0 8px">states</div>
      <div id="${NS}-toggles"></div>
      <div style="margin-top:14px;display:flex;gap:8px;align-items:center">
        <label style="display:flex;gap:6px;align-items:center;cursor:pointer">
          <input type="checkbox" data-inspector-ui="1" id="${NS}-ruler"> ruler (x × y)
        </label>
        <button data-inspector-ui="1" id="${NS}-reset" style="font:12px monospace;padding:4px 8px;border:1px solid #000;background:#fff;cursor:pointer;margin-left:auto">reset</button>
      </div>
    </div>`;
  document.documentElement.appendChild(ui);

  const toggleBtn = ui.querySelector(`#${NS}-toggle`);
  const panel = ui.querySelector(`#${NS}-panel`);

  const flash = (ids, dash) => {
    (ids || []).forEach((id) => {
      const el = document.querySelector(`[data-fb="${id}"]`);
      if (!el) return;
      el.style.outline = dash ? '1px dashed #000' : '2px solid #000';
      el.style.outlineOffset = '2px';
      clearTimeout(el.__kitf);
      el.__kitf = setTimeout(() => { el.style.outline = ''; el.style.outlineOffset = ''; }, 600);
    });
  };
  window.KITflash = flash;

  const sliderWrap = ui.querySelector(`#${NS}-sliders`);
  cfg.sliders.forEach((s) => {
    const row = document.createElement('div');
    row.style.marginBottom = '10px';
    row.innerHTML = `
      <div style="display:flex;justify-content:space-between">
        <span>${s.label}</span>
        <span data-out="${s.cssVar}" style="font-variant-numeric:tabular-nums">${vars[s.cssVar] != null ? vars[s.cssVar] : s.value}${s.unit || ''}</span>
      </div>
      <input data-inspector-ui="1" type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${vars[s.cssVar] != null ? vars[s.cssVar] : s.value}"
        style="width:100%;accent-color:#000" aria-label="${s.label}">`;
    const input = row.querySelector('input');
    const out = row.querySelector('[data-out]');
    const set = (v) => { vars[s.cssVar] = v; out.textContent = v + (s.unit || ''); };
    input.addEventListener('input', () => { set(input.value); apply(); save(); flash(s.targets); });
    row.addEventListener('mouseenter', () => flash(s.targets, true));
    row.addEventListener('mouseleave', () => (s.targets || []).forEach((id) => {
      const el = document.querySelector(`[data-fb="${id}"]`);
      if (el) { el.style.outline = ''; el.style.outlineOffset = ''; }
    }));
    sliderWrap.appendChild(row);
  });

  const toggleWrap = ui.querySelector(`#${NS}-toggles`);
  cfg.toggles.forEach((t) => {
    const wrap = document.createElement('div');
    wrap.style.marginBottom = '10px';
    wrap.innerHTML = `<div style="margin-bottom:4px">${t.label}</div><div data-row="${t.attr}" style="display:flex;gap:6px;flex-wrap:wrap"></div>`;
    const row = wrap.querySelector(`[data-row="${t.attr}"]`);
    t.values.forEach((v) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.inspectorUi = '1';
      b.dataset.attr = t.attr;
      b.dataset.value = v;
      b.textContent = v;
      b.setAttribute('aria-pressed', String(attrs[t.attr] === v));
      b.style.cssText = 'font:12px monospace;padding:4px 8px;border:1px solid #000;background:#fff;cursor:pointer';
      b.addEventListener('click', () => {
        attrs[t.attr] = v;
        row.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.value === v)));
        row.querySelectorAll('button').forEach((x) => (x.style.background = x.dataset.value === v ? '#000' : '#fff'));
        row.querySelectorAll('button').forEach((x) => (x.style.color = x.dataset.value === v ? '#fff' : '#000'));
        const ev = new CustomEvent(`${NS}:state`, { detail: { attr: t.attr, value: v } });
        window.dispatchEvent(ev);
        apply();
        save();
        flash(t.targets);
      });
      row.appendChild(b);
    });
    toggleWrap.appendChild(wrap);
  });

  // initial pressed visuals for restored states
  toggleWrap.querySelectorAll('div[data-row]').forEach((row) => {
    const attr = row.dataset.row;
    row.querySelectorAll('button').forEach((x) => {
      const sel = x.dataset.value === (attrs[attr] != null ? attrs[attr] : x.dataset.value);
      x.style.background = sel ? '#000' : '#fff';
      x.style.color = sel ? '#fff' : '#000';
    });
  });

  ui.querySelector(`#${NS}-reset`).addEventListener('click', () => {
    for (const k of Object.keys(vars)) delete vars[k];
    for (const k of Object.keys(attrs)) delete attrs[k];
    document.documentElement.removeAttribute('style');
    save();
    location.reload();
  });

  const ruler = ui.querySelector(`#${NS}-ruler`);
  const rulerBox = document.createElement('div');
  rulerBox.style.cssText = 'position:fixed;inset:0;z-index:2147483644;pointer-events:none;display:none';
  rulerBox.innerHTML = `
    <div style="position:absolute;left:0;right:0;height:1px;background:rgba(0,0,0,.3)"></div>
    <div style="position:absolute;top:0;bottom:0;width:1px;background:rgba(0,0,0,.3)"></div>
    <div style="position:absolute;width:auto;font:12px monospace;background:#000;color:#fff;padding:2px 6px"></div>`;
  const [rh, rv, chip] = rulerBox.children;
  ruler.addEventListener('change', () => {
    rulerBox.style.display = ruler.checked ? 'block' : 'none';
  });
  document.addEventListener('mousemove', (e) => {
    if (!ruler.checked) return;
    rh.style.top = e.clientY + 'px';
    rv.style.left = e.clientX + 'px';
    chip.style.left = (e.clientX + 10) + 'px';
    chip.style.top = (e.clientY + 10) + 'px';
    chip.textContent = `${e.clientX} × ${e.clientY}`;
  });
  document.documentElement.appendChild(rulerBox);

  toggleBtn.addEventListener('click', () => {
    const open = panel.style.display === 'none';
    panel.style.display = open ? 'block' : 'none';
    toggleBtn.textContent = `hud · ${open ? 'on' : 'off'}`;
  });

  apply();
})();

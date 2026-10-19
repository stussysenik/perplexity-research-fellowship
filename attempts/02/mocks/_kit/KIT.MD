# KIT — the mock stage, one setup

Every mock = one HTML file + three lines of kit. Nothing else.

## Compose

```html
<link rel="stylesheet" href="https://unpkg.com/tachyons@4.12.0/css/tachyons.min.css">
<script src="_kit/inspector.js" defer></script>
<script src="_kit/dev-hud.js" defer></script>
<script src="_kit/canvas.js" defer></script>
<script>
  window.KIT_CHECK = { widths: [1440, 1024, 768, 480, 360],
                       regions: ['aside', 'main', 'section', 'footer'],
                       visible: 'blockquote' };
  window.KIT_HUD = {
    sliders: [{ cssVar: '--sw', label: 'sidebar %', min: 16, max: 34, step: 1, unit: '%', value: 25, targets: ['sidebar'] }],
    toggles: [{ attr: 'mode', label: 'mode', values: ['quote-only', 'free'] }],
  };
</script>
```

Layers 0–4 compose: a throwaway idea needs only the `<link>`; iterations add
inspector + `KIT_CHECK`; layout-arguing versions add `KIT_HUD` sliders; the
canvas layer adds drag / rulers / grid / text / measure modes.

## Anchors

`data-fb="answer-quote-1"` — semantic, stable across versions: the same anchor
means the same element in vNN and vNN+1, so verdicts carry forward. Elements
without anchors get generated path ids; comment those only when the idea is
throwaway.

## Talk

Design talk runs `anchor · axis · value`: `answer-quote-1 · size · 1rem`.
No vibes-only critique from either side.

## Compile + verify (per version, before any handover)

```bash
pnpm install            # once, inside _kit
node _kit/check.mjs mocks/vNN.html mocks <name>   # assertions + PNGs
node _kit/kit-e2e.mjs mocks/vNN.html              # inspector + hud end-to-end
node _kit/canvas-e2e.mjs "file://…/mocks/vNN.html" # canvas end-to-end
```

Assertions: no horizontal overflow, zero region collisions, composer on
screen, visible content rendered — at every width the mock declares.
A version that fails is fixed, not shipped.

## Ports

`inspector.js` hover tooltip shows an anchor before clicking.
`dev-hud.js` sliders drive CSS variables live; toggles set `data-*` on the
root (CSS reads them); all states persist per file in localStorage; each
slider/toggle may declare `targets: [anchor…]` — dragging flashes the exact
elements it moves (outline blink), hovering the row shows a dashed hint.
`canvas.js` adds four modes: **move** (pick, drag or arrow-key, snapped to
grid), **text** (double-click any leaf to edit in place), **measure**
(drag a Δ × Δ box), **select** (plain page). Plus rulers (top/left, ticks
every 10 px, numbers every 50), a tunable grid overlay (step slider, dark
line every 10th), snap toggle, and a **clear moves + text** reset. Edits
persist per file; anchors keep them resolvable.

(() => {
  const settings = { rating: 3700, autoPlay: false, showArrow: false };
  const style = document.createElement('style');
  style.textContent = `
    #chess-mod-icon{position:fixed;top:140px;right:12px;width:96px;height:96px;border-radius:50%;
      display:flex;align-items:center;justify-content:center;text-align:center;padding:10px;
      background:#071a0b;color:#00ff41;border:2px solid #00ff41;font: bold 11px/1.25 monospace;
      box-shadow:0 0 16px #00ff4166;z-index:999999;touch-action:none;cursor:grab;user-select:none}
    #chess-mod{position:fixed;top:245px;right:12px;width:250px;max-width:calc(100vw - 24px);padding:14px;
      color:#e5e7eb;background:#101820;border:1px solid #00ff41;border-radius:13px;z-index:999998;
      font:14px system-ui,sans-serif;box-shadow:0 8px 30px #000b}
    #chess-mod.hidden{display:none} #chess-mod .head,#chess-mod .feature{display:flex;align-items:center;justify-content:space-between;gap:10px}
    #chess-mod .head{color:#00ff41;font-weight:800;margin-bottom:16px} #chess-mod .feature{margin:14px 0}
    #chess-mod button{border:1px solid #00ff41;border-radius:7px;background:#14251a;color:#00ff41;padding:7px 12px;font-weight:700}
    #chess-mod button.on{background:#00a82b;color:#041007} #chess-mod input{width:100%;accent-color:#00ff41}
    #chess-mod .value{color:#00ff41;font-weight:800} #chess-mod small{color:#91a39a}
  `;
  document.head.append(style);

  const icon = document.createElement('button');
  icon.type = 'button'; icon.id = 'chess-mod-icon'; icon.textContent = ' 卍Sprak Engine';
  document.body.append(icon);

  const menu = document.createElement('section');
  menu.id = 'chess-mod';
  menu.innerHTML = `
    <div class="head"><span>Sprak Engine V2</span><button type="button" id="mod-close" aria-label="Close">×</button></div>
    <div class="feature"><b>RATING</b><span class="value" id="mod-rating">3700</span></div>
    <input id="mod-slider" type="range" min="100" max="3700" step="50" value="3700" aria-label="Stockfish rating">
    <div class="feature"><b>Auto Play</b><button type="button" id="mod-auto">OFF</button></div>
    <div class="feature"><b>Arrow</b><button type="button" id="mod-arrow">OFF</button></div>
    <small>Rating adalah target pengaturan skill, bukan Elo terukur.</small>
  `;
  document.body.append(menu);
  const $ = id => menu.querySelector('#' + id);
  const emit = () => window.dispatchEvent(new CustomEvent('chessmod:settings', { detail: { ...settings } }));
  const slider = $('mod-slider');
  slider.addEventListener('input', () => { settings.rating = Number(slider.value); $('mod-rating').textContent = settings.rating; emit(); });
  function toggle(button, key) { settings[key] = !settings[key]; button.textContent = settings[key] ? 'ON' : 'OFF'; button.classList.toggle('on', settings[key]); emit(); }
  $('mod-auto').addEventListener('click', () => toggle($('mod-auto'), 'autoPlay'));
  $('mod-arrow').addEventListener('click', () => toggle($('mod-arrow'), 'showArrow'));
  $('mod-close').addEventListener('click', () => menu.classList.add('hidden'));

  let down = false, moved = false, sx = 0, sy = 0, ox = 0, oy = 0, suppressClick = false;
  icon.addEventListener('pointerdown', e => { down = true; moved = false; sx = e.clientX; sy = e.clientY; ox = icon.offsetLeft; oy = icon.offsetTop; icon.setPointerCapture(e.pointerId); });
  icon.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    if (moved) { icon.style.left = Math.max(0, Math.min(innerWidth - icon.offsetWidth, ox + dx)) + 'px'; icon.style.top = Math.max(0, Math.min(innerHeight - icon.offsetHeight, oy + dy)) + 'px'; icon.style.right = 'auto'; }
  });
  icon.addEventListener('pointerup', () => { down = false; if (moved) { suppressClick = true; setTimeout(() => suppressClick = false, 0); } });
  icon.addEventListener('click', () => { if (!suppressClick) menu.classList.toggle('hidden'); });

  function drawArrow(board, player) {
    const old = board.querySelector('#chess-mod-arrow-overlay'); if (old) old.remove();
    if (!settings.showArrow || !window.__chessModArrow) return;
    const { from, to } = window.__chessModArrow;
    const files = player === 'w' ? 'abcdefgh' : 'hgfedcba';
    const ranks = player === 'w' ? '87654321' : '12345678';
    const point = sq => ({ x: (files.indexOf(sq[0]) + .5) * 100 / 8, y: (ranks.indexOf(sq[1]) + .5) * 100 / 8 });
    const a = point(from), b = point(to);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'chess-mod-arrow-overlay'; svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;overflow:visible';
    svg.innerHTML = `<defs><marker id="chess-mod-arrow-head" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5 Z" fill="#00a82b"/></marker></defs><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#00a82b" stroke-width="2.8" stroke-linecap="round" marker-end="url(#chess-mod-arrow-head)" opacity=".9"/>`;
    board.append(svg);
  }
  window.ChessMod = {
    getSettings: () => ({ ...settings }),
    setArrow(from, to) { window.__chessModArrow = { from, to }; const board = document.getElementById('board'); if (board) drawArrow(board, document.getElementById('side')?.value || 'w'); },
    clearArrow() { window.__chessModArrow = null; document.getElementById('chess-mod-arrow-overlay')?.remove(); },
    drawArrow
  };
  emit();
})();

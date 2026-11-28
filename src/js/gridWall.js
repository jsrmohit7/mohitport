/**
 * Studio Blunt-style Infinite 2D Pannable & Zooming Grid Wall
 * Preserves every post's exact original frame aspect ratio (w / h) with zero cropping.
 */
export function initGridWall(items, onSelect) {
  const stage = document.getElementById('stage');
  const world = document.getElementById('world');
  const marksEl = document.getElementById('marks');
  if (!stage || !world) return { setFilter: () => {}, layout: () => {} };

  let activeFilter = 'All';
  let slots = [];
  let colsCount = 5;
  let colW = 220;
  let gap = 26;
  let totalW = 1400;
  let colHeights = [];

  const PAN = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0 };
  let ZM = 0; // 0 = resting zoomed-in, 1 = zoomed-out on fast pan
  let ZV = 0;
  let lastPanX = 0;
  let lastPanY = 0;
  let dragging = false;
  let dragStart = { x: 0, y: 0, lx: 0, ly: 0 };
  let movedDist = 0;

  // Build floating filter pill bar inside stage for Grid view
  const filterBar = document.createElement('div');
  filterBar.className = 'grid-filters';
  const filters = ['All', '@listenmindfully', '@roomnexa__official', 'YouTube', 'Reel', 'Post'];
  filterBar.innerHTML = filters.map((f) =>
    `<button type="button" data-gf="${f}" aria-pressed="${f === 'All'}">${f === 'All' ? `All (${items.length})` : f}</button>`
  ).join('');
  stage.appendChild(filterBar);

  filterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-gf]');
    if (!btn) return;
    activeFilter = btn.dataset.gf;
    filterBar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    buildWall();
  });

  function getFiltered() {
    if (activeFilter === 'All') return items;
    if (activeFilter === 'Reel' || activeFilter === 'Post') return items.filter((x) => x.kind === activeFilter);
    return items.filter((x) => x.category === activeFilter);
  }

  function buildWall() {
    world.innerHTML = '';
    if (marksEl) marksEl.innerHTML = '';
    slots = [];

    const list = getFiltered();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    gap = vw < 600 ? 18 : 28;
    colW = vw > 1400 ? 230 : vw > 900 ? 205 : vw > 600 ? 180 : 156;
    colsCount = Math.max(3, Math.ceil(vw / (colW + gap)) + 2);
    totalW = colsCount * (colW + gap);

    const infoH = 74;
    colHeights = new Array(colsCount).fill(0);

    // Repeat list if filtered set is small so the infinite wall stays full
    let wallItems = [...list];
    while (wallItems.length > 0 && wallItems.length < colsCount * 4) {
      wallItems = wallItems.concat(list);
    }

    wallItems.forEach((item) => {
      // Pick shortest column
      let col = 0;
      for (let q = 1; q < colsCount; q++) {
        if (colHeights[q] < colHeights[col]) col = q;
      }

      const ratio = (item.w && item.h) ? (item.h / item.w) : (16 / 9);
      const cardH = Math.round(colW * ratio);

      const slotEl = document.createElement('div');
      slotEl.className = 'wall-slot';
      slotEl.style.width = `${colW}px`;

      const card = document.createElement('div');
      card.className = 'card';
      card.style.height = `${cardH}px`;
      card.dataset.cursor = item.youtubeId ? 'Watch' : 'View';

      const img = document.createElement('img');
      img.alt = item.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = item.thumbUrl;
      if (item.fallbackThumb) {
        img.onerror = () => {
          if (img.src !== item.fallbackThumb) img.src = item.fallbackThumb;
        };
      }
      card.appendChild(img);

      const badge = document.createElement('span');
      badge.className = 'tag';
      badge.textContent = item.kind === 'YouTube' ? '▶ YouTube' : item.kind;
      card.appendChild(badge);

      const cap = document.createElement('div');
      cap.className = 'cap';
      cap.textContent = item.title;
      card.appendChild(cap);

      const info = document.createElement('div');
      info.className = 'info-card';
      info.innerHTML = `
        <div class="row">
          <span class="nm">${escapeHtml(item.title)}</span>
          <span class="yr">${item.account === 'RoomNexa YouTube' ? 'YT' : item.account.replace('@', '')}</span>
        </div>
        <div class="tags">${item.tags.slice(0, 3).map((t) => `<span>${escapeHtml(t)}</span>`).join('')}</div>
      `;

      const openItem = () => {
        if (movedDist < 8) onSelect(item);
      };
      card.addEventListener('click', openItem);
      info.addEventListener('click', openItem);

      slotEl.appendChild(card);
      slotEl.appendChild(info);
      world.appendChild(slotEl);

      // Plus mark at top-left of slot
      let plusEl = null;
      if (marksEl) {
        plusEl = document.createElement('i');
        plusEl.className = 'pl';
        marksEl.appendChild(plusEl);
      }

      slots.push({
        el: slotEl,
        plusEl,
        col,
        y: colHeights[col],
        h: cardH + infoH
      });

      colHeights[col] += cardH + infoH + gap;
    });

    // Ensure every column is taller than 2x viewport height so wrapping happens offscreen
    colHeights = colHeights.map((ch) => Math.max(ch, vh * 2.2));
    PAN.x = PAN.tx = 0;
    PAN.y = PAN.ty = 0;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // Wheel panning inside Grid
  stage.addEventListener('wheel', (e) => {
    if (document.body.dataset.view !== 'grid') return;
    e.preventDefault();
    PAN.tx += e.deltaX * 0.9;
    PAN.ty += e.deltaY * 0.9;
    movedDist = 0;
  }, { passive: false });

  // Pointer drag panning inside Grid
  stage.addEventListener('pointerdown', (e) => {
    if (document.body.dataset.view !== 'grid') return;
    if (e.target.closest('.grid-filters')) return;
    dragging = true;
    movedDist = 0;
    dragStart = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY };
    PAN.vx = PAN.vy = 0;
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragging || document.body.dataset.view !== 'grid') return;
    const dx = e.clientX - dragStart.lx;
    const dy = e.clientY - dragStart.ly;
    movedDist += Math.hypot(dx, dy);
    PAN.tx -= dx * 1.1;
    PAN.ty -= dy * 1.1;
    PAN.vx = -dx * 1.1;
    PAN.vy = -dy * 1.1;
    dragStart.lx = e.clientX;
    dragStart.ly = e.clientY;
  });

  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    if (movedDist > 8) {
      PAN.tx += PAN.vx * 8;
      PAN.ty += PAN.vy * 8;
    }
  });

  let lastT = performance.now();
  function tick(now) {
    const dt = Math.min(50, now - lastT);
    lastT = now;

    if (document.body.dataset.view === 'grid' && slots.length) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const ease = Math.min(1, dt / 110);
      PAN.x += (PAN.tx - PAN.x) * ease;
      PAN.y += (PAN.ty - PAN.y) * ease;

      // Speed-based zoom out (like Studio Blunt ZM)
      const speed = Math.hypot(PAN.x - lastPanX, PAN.y - lastPanY) / Math.max(8, dt);
      lastPanX = PAN.x;
      lastPanY = PAN.y;
      ZV += (speed - ZV) * Math.min(1, dt / 140);
      const wantZ = Math.min(1, ZV / 1.8);
      ZM += (wantZ - ZM) * Math.min(1, dt / 100);

      const scale = 1.12 - 0.16 * ZM; // 1.12 at rest, zooms out to 0.96 when panning fast
      const cx = vw / 2;
      const cy = vh / 2;
      const ax = vw + colW - totalW;

      slots.forEach((s) => {
        const H = colHeights[s.col];
        const ay = vh + s.h - H;
        const x0 = 16 + s.col * (colW + gap) - PAN.x;
        const y0 = 90 + s.y - PAN.y;

        const wx = ((x0 - ax) % totalW + totalW) % totalW + ax;
        const wy = ((y0 - ay) % H + H) % H + ay;

        const sx = cx + (wx - cx) * scale;
        const sy = cy + (wy - cy) * scale;

        const offscreen = sx + colW * scale < -80 || sx > vw + 80 || sy + s.h * scale < -80 || sy > vh + 80;
        if (offscreen) {
          s.el.style.visibility = 'hidden';
          if (s.plusEl) s.plusEl.style.visibility = 'hidden';
        } else {
          s.el.style.visibility = 'visible';
          s.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
          if (s.plusEl) {
            s.plusEl.style.visibility = 'visible';
            s.plusEl.style.transform = `translate3d(${(sx - gap * 0.5 * scale).toFixed(1)}px, ${(sy - gap * 0.5 * scale).toFixed(1)}px, 0)`;
          }
        }
      });
    }

    requestAnimationFrame(tick);
  }

  buildWall();
  window.addEventListener('resize', buildWall);
  requestAnimationFrame(tick);

  return { rebuild: buildWall };
}

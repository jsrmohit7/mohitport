/**
 * Studio Blunt-style Dense 3D Sculpture (#logo3d)
 * Uses all 115 real post thumbnails in their original aspect ratios with 3.4x hover lift & zoom.
 */
export function initSphere3D(items, onSelect) {
  const canvas = document.getElementById('logo3d');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Preload thumbnails into offscreen canvases with exact aspect ratio
  const thumbs = items.map((item) => {
    const ratio = (item.w && item.h) ? (item.h / item.w) : (16 / 9);
    const tw = item.w > item.h ? 192 : 120;
    const th = Math.round(tw * ratio);
    const c = document.createElement('canvas');
    c.width = tw;
    c.height = th;
    const cctx = c.getContext('2d');
    cctx.fillStyle = '#181a1e';
    cctx.fillRect(0, 0, tw, th);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cctx.drawImage(img, 0, 0, tw, th);
    };
    img.onerror = () => {
      if (item.fallbackThumb && img.src !== item.fallbackThumb) img.src = item.fallbackThumb;
    };
    img.src = item.thumbUrl;

    return { item, canvas: c, w: tw, h: th };
  });

  // Build ~240 tiles arranged into a dense Fibonacci sphere (plus interior depth)
  const TOTAL_TILES = Math.max(220, items.length * 2);
  const GA = Math.PI * (3 - Math.sqrt(5));
  const tiles = [];
  for (let i = 0; i < TOTAL_TILES; i++) {
    const y = 1 - (i / (TOTAL_TILES - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const a = GA * i;
    const thumb = thumbs[i % thumbs.length];
    tiles.push({
      thumb,
      item: thumb.item,
      x: Math.cos(a) * r,
      y,
      z: Math.sin(a) * r,
      grow: 1,
      screen: { x: 0, y: 0, w: 0, h: 0, z: 0 }
    });
  }

  let yaw = 0.2;
  let pitch = 0.12;
  let vy = 0.0025;
  let vp = 0;
  let zoom = 1;
  let zoomTarget = 1;
  let dragging = false;
  let moved = false;
  let dragStart = { x: 0, y: 0, lx: 0, ly: 0 };
  let hoverIdx = -1;
  let sorted = [];

  function pickTile(mx, my) {
    for (let i = sorted.length - 1; i >= 0; i--) {
      const t = sorted[i];
      const s = t.screen;
      const g = t.grow;
      if (Math.abs(mx - s.x) <= (s.w * g) / 2 && Math.abs(my - s.y) <= (s.h * g) / 2) {
        return t;
      }
    }
    return null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    moved = false;
    dragStart = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (dragging) {
      const dx = e.clientX - dragStart.lx;
      const dy = e.clientY - dragStart.ly;
      dragStart.lx = e.clientX;
      dragStart.ly = e.clientY;
      if (Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 5) moved = true;
      if (moved) {
        vy = dx * 0.0055;
        vp = dy * 0.0055;
        yaw += vy;
        pitch = Math.max(-1.2, Math.min(1.2, pitch + vp));
        hoverIdx = -1;
      }
      return;
    }

    const hit = pickTile(mx, my);
    hoverIdx = hit ? tiles.indexOf(hit) : -1;
    canvas.dataset.cursor = hit ? 'Open story' : '';
  });

  canvas.addEventListener('pointerup', (e) => {
    dragging = false;
    if (!moved) {
      const rect = canvas.getBoundingClientRect();
      const hit = pickTile(e.clientX - rect.left, e.clientY - rect.top);
      if (hit) onSelect(hit.item);
    }
  });

  canvas.addEventListener('pointerleave', () => {
    hoverIdx = -1;
    canvas.dataset.cursor = '';
  });

  canvas.addEventListener('wheel', (e) => {
    if (document.body.dataset.view !== 'sphere') return;
    e.preventDefault();
    zoomTarget = Math.max(0.55, Math.min(2.8, zoomTarget * Math.exp(-e.deltaY * 0.0012)));
  }, { passive: false });

  function render() {
    if (document.body.dataset.view === 'sphere') {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w > 0 && h > 0) {
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }

        zoom += (zoomTarget - zoom) * 0.14;
        if (!dragging) {
          yaw += vy;
          vy = vy * 0.97 + 0.0022 * 0.03;
          pitch += vp;
          vp *= 0.94;
        }

        const R = Math.min(w, h) * 0.34 * zoom;
        const cyw = Math.cos(yaw), syw = Math.sin(yaw);
        const cp = Math.cos(pitch), sp = Math.sin(pitch);

        tiles.forEach((t, idx) => {
          const x1 = t.x * cyw + t.z * syw;
          const z1 = -t.x * syw + t.z * cyw;
          const y2 = t.y * cp - z1 * sp;
          const z2 = t.y * sp + z1 * cp;

          const persp = 4.2 / (4.2 - z2);
          const baseScale = (R * 0.24) / 120;
          t.screen.x = w / 2 + x1 * R * persp;
          t.screen.y = h / 2 + y2 * R * persp;
          t.screen.w = t.thumb.w * baseScale * persp;
          t.screen.h = t.thumb.h * baseScale * persp;
          t.screen.z = z2;

          const wantGrow = idx === hoverIdx ? 3.2 : 1;
          t.grow += (wantGrow - t.grow) * 0.18;
        });

        sorted = [...tiles].sort((a, b) => a.screen.z - b.screen.z);

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const lifted = [];
        sorted.forEach((t) => {
          if (t.grow > 1.04) {
            lifted.push(t);
            return;
          }
          const s = t.screen;
          const alpha = Math.max(0.28, Math.min(1, (s.z + 1.15) * 0.55));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.roundRect(s.x - s.w / 2, s.y - s.h / 2, s.w, s.h, 5);
          ctx.clip();
          ctx.drawImage(t.thumb.canvas, s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
          ctx.restore();
        });

        // Draw hovered / lifted card on top with soft shadow (Studio Blunt LIFT effect)
        lifted.sort((a, b) => a.grow - b.grow).forEach((t) => {
          const s = t.screen;
          const w2 = s.w * t.grow;
          const h2 = s.h * t.grow;
          const k = Math.min(1, (t.grow - 1) / 2.2);
          ctx.save();
          ctx.shadowColor = `rgba(24, 26, 30, ${0.42 * k})`;
          ctx.shadowBlur = 24 * k;
          ctx.beginPath();
          ctx.roundRect(s.x - w2 / 2, s.y - h2 / 2, w2, h2, 8);
          ctx.clip();
          ctx.drawImage(t.thumb.canvas, s.x - w2 / 2, s.y - h2 / 2, w2, h2);
          ctx.restore();
        });

        ctx.restore();
      }
    }
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

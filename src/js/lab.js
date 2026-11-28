/**
 * Interactive Motion Lab in the footer (inspired by studioblunt.com/lab)
 */
export function initLab() {
  const labEl = document.getElementById('lab');
  const canvas = document.getElementById('labCanvas');
  const asciiEl = document.getElementById('labText');
  const uiEl = document.getElementById('labUI');
  const shuffleBtn = document.getElementById('labShuffle');
  if (!labEl || !canvas || !uiEl || !shuffleBtn) return;

  const ctx = canvas.getContext('2d');
  let mode = 0; // 0: Retention Waveform, 1: Kinetic Grid, 2: ASCII Timeline
  let speed = 1.2;
  let density = 24;
  let pointer = { x: 0.5, y: 0.5, active: false };
  let t = 0;

  const experiments = [
    { name: 'Retention Waveform', sub: 'Audio-reactive pacing bars', dark: false },
    { name: 'Kinetic Type Grid', sub: 'Interactive frame matrix', dark: true },
    { name: 'ASCII Timeline', sub: 'Live text-mode visualizer', dark: false }
  ];

  function buildUI() {
    const exp = experiments[mode];
    labEl.classList.toggle('dark', exp.dark);
    asciiEl.hidden = mode !== 2;
    canvas.hidden = mode === 2;

    uiEl.innerHTML = `
      <div class="lab-ui-hd"><span>${exp.name}</span><span>${mode + 1}/3</span></div>
      <div class="lab-ui-sub">${exp.sub}</div>
      <label class="lab-ui-row">
        <span>Tempo</span>
        <input type="range" id="labSpeed" min="0.2" max="3" step="0.1" value="${speed}" />
        <output>${speed.toFixed(1)}x</output>
      </label>
      <label class="lab-ui-row">
        <span>Density</span>
        <input type="range" id="labDensity" min="10" max="44" step="2" value="${density}" />
        <output>${density}</output>
      </label>
    `;

    const sInput = document.getElementById('labSpeed');
    const dInput = document.getElementById('labDensity');
    sInput.addEventListener('input', (e) => {
      speed = parseFloat(e.target.value);
      sInput.nextElementSibling.textContent = `${speed.toFixed(1)}x`;
    });
    dInput.addEventListener('input', (e) => {
      density = parseInt(e.target.value, 10);
      dInput.nextElementSibling.textContent = String(density);
    });
  }

  shuffleBtn.addEventListener('click', () => {
    mode = (mode + 1) % experiments.length;
    buildUI();
  });

  labEl.addEventListener('pointermove', (e) => {
    const rect = labEl.getBoundingClientRect();
    pointer.x = (e.clientX - rect.left) / rect.width;
    pointer.y = (e.clientY - rect.top) / rect.height;
    pointer.active = true;
  });
  labEl.addEventListener('pointerleave', () => { pointer.active = false; });

  function render() {
    t += 0.016 * speed;
    const w = labEl.clientWidth;
    const h = labEl.clientHeight;
    if (w > 0 && h > 0) {
      if (mode === 2) {
        const cols = Math.min(64, Math.max(24, Math.floor(w / 14)));
        const rows = Math.min(28, Math.max(12, Math.floor(h / 20)));
        const chars = ' .:-=+*#%@';
        let out = '';
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const dx = c / cols - pointer.x;
            const dy = r / rows - pointer.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const val = Math.sin(dist * (density * 0.6) - t * 3) * 0.5 + 0.5;
            out += chars[Math.floor(val * (chars.length - 1))];
          }
          out += '\n';
        }
        asciiEl.textContent = out;
      } else {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = mode === 1 ? '#181a1e' : '#e7e5e1';
        ctx.fillRect(0, 0, w, h);

        if (mode === 0) {
          const count = density;
          const gap = w / count;
          for (let i = 0; i < count; i++) {
            const nx = i / count;
            const influence = pointer.active ? Math.max(0, 1 - Math.abs(nx - pointer.x) * 4) : 0.2;
            const amp = (Math.sin(i * 0.45 + t * 2.4) * 0.5 + 0.5) * 0.45 + influence * 0.45;
            const bh = Math.max(16, amp * h * 0.65);
            ctx.fillStyle = i % 5 === 0 ? '#c6ff00' : '#181a1e';
            ctx.fillRect(i * gap + 4, (h - bh) / 2, Math.max(4, gap - 8), bh);
          }
        } else {
          // Kinetic Grid
          const cols = Math.max(6, Math.round(density * 0.6));
          const rows = Math.max(4, Math.round(cols * (h / w)));
          const cw = w / cols;
          const ch = h / rows;
          ctx.font = `500 ${Math.round(Math.min(cw, ch) * 0.48)}px "Inter", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const glyphs = ['M', 'O', 'H', 'I', 'T', '■', '↗', '▶'];
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const cx = (c + 0.5) * cw;
              const cy = (r + 0.5) * ch;
              const d = Math.hypot(c / cols - pointer.x, r / rows - pointer.y);
              const active = d < 0.22;
              ctx.fillStyle = active ? '#c6ff00' : 'rgba(231, 229, 225, 0.35)';
              const chIdx = (r + c + Math.floor(t * 2)) % glyphs.length;
              ctx.fillText(glyphs[chIdx], cx, cy);
            }
          }
        }
        ctx.restore();
      }
    }
    requestAnimationFrame(render);
  }

  buildUI();
  requestAnimationFrame(render);
}

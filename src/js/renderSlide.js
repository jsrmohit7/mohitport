/**
 * Draws a crisp 9:16 editorial story slide onto a canvas.
 */
export function drawSlideCanvas(canvas, item, slideIdx = 0, time = 0) {
  const slide = item.slides[slideIdx % item.slides.length];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 360;
  const h = canvas.clientHeight || 640;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);

  const bg = item.bg || '#181a1e';
  const fg = item.fg || '#e7e5e1';
  const accent = item.accent || '#c6ff00';

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative motion pattern based on slide.style
  ctx.save();
  if (slide.style === 'kinetic-wave') {
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 10; row++) {
      ctx.beginPath();
      const yBase = h * 0.45 + row * 24;
      for (let x = 0; x <= w; x += 12) {
        const y = yBase + Math.sin(x * 0.025 + time * 1.6 + row * 0.5) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (slide.style === 'timeline-bars') {
    const bars = 18;
    const bw = (w - 48) / bars;
    for (let i = 0; i < bars; i++) {
      const pct = 0.25 + 0.65 * Math.abs(Math.sin(i * 0.55 + time * 1.3));
      const bh = pct * (h * 0.24);
      ctx.fillStyle = i % 4 === 0 ? accent : fg;
      ctx.globalAlpha = i % 4 === 0 ? 0.85 : 0.16;
      ctx.fillRect(24 + i * bw, h * 0.68 - bh, Math.max(2, bw - 4), bh);
    }
    // Playhead
    const px = 24 + ((time * 40) % (w - 48));
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = accent;
    ctx.fillRect(px, h * 0.42, 2, h * 0.28);
  } else if (slide.style === 'ui-frames') {
    ctx.strokeStyle = fg;
    ctx.globalAlpha = 0.15;
    ctx.lineWidth = 1;
    const pad = 22;
    ctx.strokeRect(pad, h * 0.42, w - pad * 2, h * 0.28);
    ctx.strokeRect(pad + 12, h * 0.42 + 14, (w - pad * 2) * 0.45, 18);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.85;
    const dotX = pad + 24 + ((Math.sin(time * 1.4) + 1) * 0.5) * (w - pad * 2 - 48);
    const dotY = h * 0.56 + Math.cos(time * 1.1) * 24;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // grid-pulse
    ctx.fillStyle = fg;
    for (let gx = 24; gx < w - 20; gx += 26) {
      for (let gy = h * 0.44; gy < h * 0.74; gy += 26) {
        const pulse = Math.sin(gx * 0.04 + gy * 0.04 + time * 2);
        ctx.globalAlpha = pulse > 0.4 ? 0.8 : 0.14;
        ctx.fillStyle = pulse > 0.6 ? accent : fg;
        ctx.fillRect(gx, gy, 3, 3);
      }
    }
  }
  ctx.restore();

  // Top Header inside slide
  const padX = Math.max(16, w * 0.065);
  ctx.fillStyle = accent;
  ctx.font = `600 ${Math.max(10, Math.round(w * 0.032))}px "JetBrains Mono", monospace`;
  ctx.fillText(slide.kicker, padX, h * 0.13);

  // Main Headline
  ctx.fillStyle = fg;
  const headSize = Math.max(18, Math.round(w * 0.088));
  ctx.font = `500 ${headSize}px "Inter", sans-serif`;
  const lines = slide.headline.split('\n');
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, padX, h * 0.21 + idx * (headSize * 1.16));
  });

  // Sub-copy near bottom
  ctx.fillStyle = fg;
  ctx.globalAlpha = 0.72;
  const subSize = Math.max(11, Math.round(w * 0.038));
  ctx.font = `400 ${subSize}px "Inter", sans-serif`;
  wrapText(ctx, slide.sub, padX, h * 0.78, w - padX * 2, subSize * 1.38);
  ctx.globalAlpha = 1;

  // Footer metadata line
  ctx.fillStyle = fg;
  ctx.globalAlpha = 0.55;
  ctx.font = `400 ${Math.max(10, Math.round(w * 0.032))}px "Inter", sans-serif`;
  ctx.fillText(item.type, padX, h - 24);
  ctx.textAlign = 'right';
  ctx.fillText(item.handle, w - padX, h - 24);
  ctx.textAlign = 'left';

  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currY);
}

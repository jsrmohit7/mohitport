import { PORTFOLIO_ITEMS, ABOUT_DATA, ACCOUNT_STATS } from '../data/portfolio.js';
import { drawSlideCanvas } from './renderSlide.js';
import { initGridWall } from './gridWall.js';
import { initLab } from './lab.js';
import { initSphere3D } from './sphere3d.js';

(function () {
  'use strict';

  const html = document.documentElement;
  const body = document.body;
  const matrixEl = document.getElementById('matrix');
  const halvesEl = document.getElementById('halves');
  const aboutEl = document.getElementById('about');
  const caseEl = document.getElementById('case');
  const peekEl = document.getElementById('peek');
  const peekCanvas = document.getElementById('peekCanvas');

  // 1. Live IST Clock & Visit Counter
  const clockEl = document.getElementById('clock');
  const counterEl = document.getElementById('counter');
  function updateClock() {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(now);
    if (clockEl) clockEl.textContent = fmt;
  }
  updateClock();
  setInterval(updateClock, 1000);

  if (counterEl) {
    const visits = parseInt(localStorage.getItem('mohit-visits') || '1042', 10) + 1;
    localStorage.setItem('mohit-visits', String(visits));
    counterEl.textContent = String(visits).padStart(11, '0');
  }

  // 2. Hello Hero Opening Animation + Cursor Photo Trail (just like studioblunt.com)
  let helloOn = true;
  let helloDone = false;
  let trailDist = 0;
  let trailLast = { x: 0, y: 0 };
  let trailIdx = 0;
  const trailEls = [];

  function dropHelloSnapshot(x, y, item) {
    const c = document.createElement('div');
    c.className = 'peek trail on';
    c.style.aspectRatio = item.aspectRatio || '9 / 16';
    c.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    c.innerHTML = `<img alt="" src="${item.thumbUrl}">`;
    peekEl.parentNode.insertBefore(c, peekEl);
    trailEls.push(c);
    while (trailEls.length > 6) trailEls.shift().remove();
    c.animate([
      { clipPath: 'inset(0 0 0 0)' },
      { clipPath: 'inset(0 0 0 0)', offset: 0.35 },
      { clipPath: 'inset(50% 0 50% 0)' }
    ], { duration: 1200, easing: 'cubic-bezier(.77, 0, .18, 1)', fill: 'forwards' }).onfinish = () => {
      c.remove();
      const idx = trailEls.indexOf(c);
      if (idx >= 0) trailEls.splice(idx, 1);
    };
  }

  window.addEventListener('pointermove', (e) => {
    if (!helloOn || helloDone || e.pointerType !== 'mouse') return;
    if (e.target.closest('.site-head')) {
      hidePeek();
      return;
    }
    const item = PORTFOLIO_ITEMS[trailIdx % PORTFOLIO_ITEMS.length];
    const px = Math.min(window.innerWidth - 220, e.clientX + 18);
    const py = Math.min(window.innerHeight - 320, Math.max(70, e.clientY + 18));
    showPeek(item);
    peekEl.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    trailDist += Math.hypot(e.clientX - trailLast.x, e.clientY - trailLast.y);
    trailLast = { x: e.clientX, y: e.clientY };
    if (trailDist > 90) {
      trailDist = 0;
      dropHelloSnapshot(px, py, item);
      trailIdx = (trailIdx + 1) % PORTFOLIO_ITEMS.length;
    }
  });

  function dismissHello() {
    if (helloDone) return;
    helloDone = true;
    helloOn = false;
    hidePeek();
    trailEls.forEach((c) => c.remove());
    trailEls.length = 0;
    html.classList.remove('hello', 'hello-a1');
    html.classList.add('hello-go');
    setTimeout(() => html.classList.remove('hello-go'), 1100);
  }

  window.addEventListener('wheel', dismissHello, { once: true, passive: true });
  window.addEventListener('touchmove', dismissHello, { once: true, passive: true });
  window.addEventListener('keydown', dismissHello, { once: true });
  window.addEventListener('click', (e) => {
    if (helloOn && !e.target.closest('.site-head')) dismissHello();
  });
  setTimeout(dismissHello, 4500);

  // 3. View Switching
  const navButtons = document.querySelectorAll('.site-head .nav-link[data-view]');
  function setView(view) {
    dismissHello();
    closeCase();
    closeLightbox();

    if (view === 'lab') {
      setView('abcd');
      setTimeout(() => {
        document.getElementById('lab')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }

    body.dataset.view = view;
    matrixEl.classList.toggle('on', view === 'abcd');
    aboutEl.classList.toggle('on', view === 'about');

    navButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.view === view));
    });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  document.getElementById('brandHome')?.addEventListener('click', (e) => {
    e.preventDefault();
    setView('abcd');
    matrixEl.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 4. Theme Toggle
  const themeBtn = document.getElementById('themeToggle');
  themeBtn?.addEventListener('click', () => {
    const isDark = html.dataset.theme === 'dark';
    html.dataset.theme = isDark ? 'light' : 'dark';
    themeBtn.textContent = isDark ? 'Theme: Light' : 'Theme: Dark';
  });

  // 5. Render List / ABCD Matrix (3 columns + random image-slice wipe sweeps)
  let activeFilter = 'All';
  const categories = ['All', '@listenmindfully', '@roomnexa__official', 'YouTube', 'Reel', 'Post'];
  const rowEntries = [];

  function renderMatrix() {
    halvesEl.innerHTML = '';
    rowEntries.length = 0;

    const cols = [[], [], []];
    PORTFOLIO_ITEMS.forEach((item, idx) => cols[idx % 3].push(item));

    cols.forEach((colItems, colIdx) => {
      const colDiv = document.createElement('div');
      colDiv.className = 'half';

      const hd = document.createElement('div');
      hd.className = 'line hd';
      if (colIdx === 0) {
        hd.innerHTML = `<span style="grid-column:1/5;display:flex;gap:10px;flex-wrap:wrap;">
          ${categories.map((cat) => `<button type="button" data-filter="${cat}" aria-pressed="${activeFilter === cat}">${cat === 'All' ? `All (${ACCOUNT_STATS.total})` : cat}</button>`).join('')}
        </span>`;
      } else if (colIdx === 1) {
        hd.innerHTML = `<span>Channel / Type</span><span>Post / Reel</span><span>Ratio</span><span></span>`;
      } else {
        hd.innerHTML = `<span>Channel / Type</span><span>Post / Reel</span><span>Ratio</span><span></span>`;
      }
      colDiv.appendChild(hd);

      colItems.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'line proj';
        const match =
          activeFilter === 'All' ||
          item.category === activeFilter ||
          item.kind === activeFilter;
        if (!match) row.classList.add('off');
        row.dataset.cursor = item.caseStudy ? 'Case' : 'View';

        const ratioText = item.w && item.h ? `${item.w}×${item.h}` : item.aspectRatio;
        row.innerHTML = `
          <span class="w-ty" style="overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.type)}</span>
          <span class="w-t">${escapeHtml(item.title)}</span>
          <span class="w-y">${ratioText}</span>
          <a class="go" href="${item.url}" target="_blank" rel="noopener" title="Open original post" data-cursor="↗">↗</a>
        `;

        row.addEventListener('mouseenter', () => showPeek(item));
        row.addEventListener('mouseleave', hidePeek);
        row.addEventListener('click', (e) => {
          if (e.target.closest('a.go')) return;
          if (item.caseStudy) openCase(item);
          else openLightbox(item);
        });

        colDiv.appendChild(row);
        if (match) rowEntries.push({ el: row, item });
      });

      halvesEl.appendChild(colDiv);
    });

    halvesEl.querySelectorAll('button[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        renderMatrix();
      });
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // Studio Blunt idle image-slice wipe sweeps across visible List rows
  function sweepLoop() {
    if (body.dataset.view === 'abcd' && !helloOn && !document.hidden && rowEntries.length) {
      const visible = rowEntries.filter((r) => {
        const rect = r.el.getBoundingClientRect();
        return rect.top > 90 && rect.bottom < window.innerHeight - 20;
      });
      if (visible.length) {
        const pick = visible[Math.floor(Math.random() * visible.length)];
        if (!pick.el.matches(':hover')) {
          const bar = document.createElement('span');
          bar.className = 'sweep';
          bar.style.backgroundImage = `url('${pick.item.thumbUrl}')`;
          bar.style.backgroundPosition = `center ${15 + Math.floor(Math.random() * 70)}%`;
          pick.el.appendChild(bar);
          bar.animate([
            { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', offset: 0.2 },
            { clipPath: 'inset(0 0 0 0%)', offset: 0.8 },
            { clipPath: 'inset(0 0 0 100%)' }
          ], { duration: 1600, easing: 'cubic-bezier(.77, 0, .18, 1)' }).onfinish = () => bar.remove();
        }
      }
    }
    setTimeout(sweepLoop, 900);
  }

  // Hover Peek Floating Card (exact original aspect ratio)
  let peekItem = null;
  function showPeek(item) {
    peekItem = item;
    peekEl.style.aspectRatio = item.aspectRatio || '9 / 16';
    const ratioNum = item.w && item.h ? item.w / item.h : 1;
    peekEl.classList.toggle('is-wide', ratioNum > 1.2);
    peekEl.classList.toggle('is-mid', ratioNum >= 0.72 && ratioNum <= 1.2);
    peekEl.classList.add('on');

    const existingImg = peekEl.querySelector('img');
    if (existingImg) existingImg.remove();
    if (item.thumbUrl) {
      peekCanvas.hidden = true;
      const img = document.createElement('img');
      img.src = item.thumbUrl;
      img.alt = item.title;
      img.onerror = () => {
        if (item.fallbackThumb && img.src !== item.fallbackThumb) img.src = item.fallbackThumb;
      };
      peekEl.appendChild(img);
    } else {
      peekCanvas.hidden = false;
      drawSlideCanvas(peekCanvas, item, 0, 0.4);
    }
  }

  function hidePeek() {
    peekItem = null;
    peekEl.classList.remove('on');
  }

  window.addEventListener('pointermove', (e) => {
    if (peekItem && !helloOn) {
      const x = Math.min(window.innerWidth - 260, e.clientX + 24);
      const y = Math.min(window.innerHeight - 360, Math.max(70, e.clientY - 110));
      peekEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  });

  // 6. Story Lightbox (Exact original aspect ratio + real HD post + YouTube/IG embed toggle)
  const lbEl = document.getElementById('lb');
  const lbFrame = document.getElementById('lbFrame');
  const lbBars = document.getElementById('lbBars');
  const lbMedia = document.getElementById('lbMedia');
  const lbLink = document.getElementById('lbLink');
  const lbSnd = document.getElementById('lbSnd');
  const lbInfoBtn = document.getElementById('lbInfoBtn');
  const lbDrawerContent = document.getElementById('lbDrawerContent');
  const lbPrevNb = document.getElementById('lbPrevNb');
  const lbNextNb = document.getElementById('lbNextNb');

  let lbItemIdx = 0;
  let lbSlideIdx = 0;
  let lbProgress = 0;
  let lbTimer = null;

  function openLightbox(item) {
    lbItemIdx = PORTFOLIO_ITEMS.indexOf(item);
    if (lbItemIdx < 0) lbItemIdx = 0;
    lbSlideIdx = 0;
    lbFrame.classList.remove('open');
    lbEl.classList.add('on');
    renderLightboxSlide();
  }

  function closeLightbox() {
    lbEl.classList.remove('on');
    lbFrame.classList.remove('open');
    lbMedia.innerHTML = '';
    if (lbTimer) cancelAnimationFrame(lbTimer);
  }

  function renderLightboxSlide(forceEmbed = false) {
    const item = PORTFOLIO_ITEMS[lbItemIdx];
    const ratioNum = item.w && item.h ? item.w / item.h : 0.5625;
    lbFrame.classList.remove('is-wide', 'is-mid', 'is-tall');
    if (ratioNum > 1.2) lbFrame.classList.add('is-wide');
    else if (ratioNum >= 0.72) lbFrame.classList.add('is-mid');
    else lbFrame.classList.add('is-tall');
    lbFrame.style.aspectRatio = item.aspectRatio || '9 / 16';

    const prevItem = PORTFOLIO_ITEMS[(lbItemIdx - 1 + PORTFOLIO_ITEMS.length) % PORTFOLIO_ITEMS.length];
    const nextItem = PORTFOLIO_ITEMS[(lbItemIdx + 1) % PORTFOLIO_ITEMS.length];

    lbPrevNb.textContent = `↑ ${prevItem.title}`;
    lbNextNb.textContent = `↓ ${nextItem.title}`;
    lbBars.innerHTML = item.slides.map((_, i) => `<i style="--p:${i < lbSlideIdx ? 1 : 0}"></i>`).join('');

    lbMedia.innerHTML = '';
    const slide = item.slides[lbSlideIdx % item.slides.length];
    const ytId = slide.youtubeId || item.youtubeId;

    if (ytId) {
      const muted = lbSnd.getAttribute('aria-pressed') !== 'true' ? 1 : 0;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=${muted}&playsinline=1&rel=0`;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.allowFullscreen = true;
      lbMedia.appendChild(iframe);
    } else if (forceEmbed && (slide.instagramPostUrl || item.instagramPostUrl)) {
      const igUrl = (slide.instagramPostUrl || item.instagramPostUrl).replace(/\/?$/, '/embed/');
      const iframe = document.createElement('iframe');
      iframe.src = igUrl;
      iframe.allowFullscreen = true;
      lbMedia.appendChild(iframe);
    } else {
      const img = document.createElement('img');
      img.src = slide.image || item.thumbUrl;
      img.alt = item.title;
      img.style.objectFit = 'contain';
      if (item.fallbackThumb) {
        img.onerror = () => {
          if (img.src !== item.fallbackThumb) img.src = item.fallbackThumb;
        };
      }
      lbMedia.appendChild(img);
    }

    lbLink.href = item.url;
    lbLink.textContent = item.kind === 'YouTube' ? 'Watch on YouTube ↗' : `Open ${item.kind} ↗`;
    lbLink.hidden = false;

    lbDrawerContent.innerHTML = `
      <div>
        <p class="k">${escapeHtml(item.type)} · ${item.w}×${item.h}</p>
        <h3>${escapeHtml(item.title)}</h3>
      </div>
      <div class="tags">${item.tags.map((t) => `<span>${escapeHtml(t)}</span>`).join('')}</div>
      <p>${escapeHtml(item.summary)}</p>
      <div>
        <p class="k">Deliverables</p>
        <p>${item.deliverables.join(' · ')}</p>
      </div>
      <div class="links">
        <a href="${item.url}" target="_blank" rel="noopener">View on ${item.kind === 'YouTube' ? 'YouTube' : 'Instagram'} ↗</a>
        ${item.instagramPostUrl ? `<button type="button" class="lb-pill" id="lbEmbedBtn" style="background:#e7e5e1;color:#181a1e;">Play Live IG Embed</button>` : ''}
        ${item.caseStudy ? `<button type="button" class="lb-pill" id="lbOpenCaseBtn" style="background:#e7e5e1;color:#181a1e;">Read Case Study →</button>` : ''}
      </div>
    `;

    document.getElementById('lbEmbedBtn')?.addEventListener('click', () => {
      lbFrame.classList.remove('open');
      renderLightboxSlide(true);
    });
    document.getElementById('lbOpenCaseBtn')?.addEventListener('click', () => {
      closeLightbox();
      openCase(item);
    });

    lbProgress = 0;
    if (lbTimer) cancelAnimationFrame(lbTimer);
    let last = performance.now();

    function tick(now) {
      if (!lbEl.classList.contains('on')) return;
      const dt = (now - last) / 1000;
      last = now;
      if (!lbFrame.classList.contains('open') && !ytId && !forceEmbed) {
        lbProgress += dt / 6.0;
        const bar = lbBars.children[lbSlideIdx];
        if (bar) bar.style.setProperty('--p', String(Math.min(1, lbProgress)));
        if (lbProgress >= 1) {
          nextSlide();
          return;
        }
      }
      lbTimer = requestAnimationFrame(tick);
    }
    lbTimer = requestAnimationFrame(tick);
  }

  function nextSlide() {
    const item = PORTFOLIO_ITEMS[lbItemIdx];
    if (lbSlideIdx < item.slides.length - 1) {
      lbSlideIdx++;
      renderLightboxSlide();
    } else {
      lbItemIdx = (lbItemIdx + 1) % PORTFOLIO_ITEMS.length;
      lbSlideIdx = 0;
      renderLightboxSlide();
    }
  }

  function prevSlide() {
    if (lbSlideIdx > 0) {
      lbSlideIdx--;
      renderLightboxSlide();
    } else {
      lbItemIdx = (lbItemIdx - 1 + PORTFOLIO_ITEMS.length) % PORTFOLIO_ITEMS.length;
      lbSlideIdx = 0;
      renderLightboxSlide();
    }
  }

  lbFrame.addEventListener('click', (e) => {
    if (e.target.closest('.lb-ui, .lb-ic, .lb-drawer')) return;
    const rect = lbFrame.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width * 0.35) prevSlide();
    else nextSlide();
  });

  lbPrevNb.addEventListener('click', () => {
    lbItemIdx = (lbItemIdx - 1 + PORTFOLIO_ITEMS.length) % PORTFOLIO_ITEMS.length;
    lbSlideIdx = 0;
    renderLightboxSlide();
  });
  lbNextNb.addEventListener('click', () => {
    lbItemIdx = (lbItemIdx + 1) % PORTFOLIO_ITEMS.length;
    lbSlideIdx = 0;
    renderLightboxSlide();
  });

  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  document.getElementById('lbBack').addEventListener('click', closeLightbox);
  lbInfoBtn.addEventListener('click', () => lbFrame.classList.add('open'));
  document.getElementById('lbGrab').addEventListener('click', () => lbFrame.classList.remove('open'));
  lbSnd.addEventListener('click', () => {
    const pressed = lbSnd.getAttribute('aria-pressed') === 'true';
    lbSnd.setAttribute('aria-pressed', String(!pressed));
  });

  // 7. Case Study View
  const csBody = document.getElementById('csBody');
  const csCount = document.getElementById('csCount');
  const csNext = document.getElementById('csNext');
  const caseItems = PORTFOLIO_ITEMS.filter((p) => p.caseStudy);

  function openCase(item) {
    const idx = caseItems.indexOf(item);
    const nextItem = caseItems[(idx + 1) % caseItems.length];
    csCount.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(caseItems.length).padStart(2, '0')}`;
    csNext.textContent = `Next: ${nextItem.title} →`;
    csNext.onclick = () => openCase(nextItem);

    const accountPosts = PORTFOLIO_ITEMS.filter((p) => p.account === item.account).slice(0, 6);
    const cd = item.caseData;

    csBody.innerHTML = `
      <div class="cs-top">
        <h1 class="cs-title">${escapeHtml(item.title)}</h1>
      </div>
      <div class="cs-hero" style="aspect-ratio:${item.youtubeId ? '16 / 9' : (item.aspectRatio || '16 / 9')}; max-height:78vh;">
        ${item.youtubeId
          ? `<iframe src="https://www.youtube.com/embed/${item.youtubeId}?rel=0" style="width:100%;height:100%;border:0;" allow="autoplay; encrypted-media" allowfullscreen></iframe>`
          : `<img src="${item.thumbUrl}" alt="${escapeHtml(item.title)}" style="width:100%;height:100%;object-fit:contain;background:#181a1e;" />`}
      </div>
      <div class="cs-intro">
        <h2 class="cs-head">${escapeHtml(cd.headline)}</h2>
        <div class="cs-meta">
          <div><p class="ab-k">Client</p><p>${escapeHtml(cd.client)}</p></div>
          <div><p class="ab-k">Role</p><p>${escapeHtml(cd.role)}</p></div>
          <div><p class="ab-k">Timeline</p><p>${escapeHtml(cd.timeline)}</p></div>
          <div><p class="ab-k">Link</p><p><a href="${item.url}" target="_blank" rel="noopener" style="text-decoration:underline;">${escapeHtml(cd.linkLabel)}</a></p></div>
        </div>
      </div>
      <div class="cs-txt">
        <div>${cd.paragraphs.map((p) => `<p style="margin-bottom:1.2em;">${escapeHtml(p)}</p>`).join('')}</div>
      </div>
      <div class="cs-grid" style="align-items:start;">
        ${accountPosts.map((p) => `
          <div class="cs-m" style="aspect-ratio:${p.aspectRatio};height:auto;cursor:pointer;" data-open-id="${p.id}">
            <img src="${p.thumbUrl}" alt="${escapeHtml(p.title)}" style="width:100%;height:100%;object-fit:cover;" />
          </div>
        `).join('')}
      </div>
    `;

    caseEl.classList.add('on');
    caseEl.scrollTop = 0;
    csBody.querySelectorAll('[data-open-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const found = PORTFOLIO_ITEMS.find((x) => x.id === el.dataset.openId);
        if (found) openLightbox(found);
      });
    });
  }

  function closeCase() {
    caseEl.classList.remove('on');
  }
  document.getElementById('csBack').addEventListener('click', closeCase);

  // 8. About View Population, Less/More Slider & Studio Blunt Pixel Brush Trail
  const abBs = document.getElementById('abBs');
  abBs?.addEventListener('input', (e) => {
    aboutEl.dataset.bs = e.target.value;
  });

  const aboutClientsEl = document.getElementById('aboutClients');
  if (aboutClientsEl) aboutClientsEl.innerHTML = ABOUT_DATA.clients.map((c) => `<li>${c}</li>`).join('');
  const aboutToolsEl = document.getElementById('aboutTools');
  if (aboutToolsEl) aboutToolsEl.innerHTML = ABOUT_DATA.tools.map((t) => `<li>${t}</li>`).join('');
  const servicesEl = document.querySelector('.ab-rows[data-kind="S"]');
  if (servicesEl) {
    servicesEl.innerHTML = ABOUT_DATA.services.map((s) => `
      <div class="ab-row">
        <span style="color:var(--muted);">${s.num}</span>
        <span>${s.name}</span>
        <span style="color:var(--muted);">${s.tag}</span>
      </div>
    `).join('');
  }

  const abAbcd = document.getElementById('abAbcd');
  const abAbcdHd = document.getElementById('abAbcdHd');
  const abcdWords = [['A', 'Attention'], ['B', 'Branding'], ['C', 'Channels'], ['D', 'Delivery']];
  if (abAbcd) abAbcd.innerHTML = abcdWords.map(([l]) => `<span>${l}</span>`).join('');
  if (abAbcdHd) {
    abAbcdHd.innerHTML = abcdWords.map(([l, w]) => `<span title="${w}">${l}</span>`).join('') + '<span style="color:var(--muted);">Mohit Studio</span>';
  }

  // Pixel-grid brush trail on About page (14px white/lime cells behind text)
  (function initAboutBrush() {
    const cv = document.getElementById('abTrail');
    if (!cv) return;
    const cx = cv.getContext('2d');
    const S = 14;
    const LIFE = 1300;
    const cells = new Map();
    let dpr = 1;
    let last = null;
    let raf = 0;

    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
    }
    size();
    window.addEventListener('resize', size);

    function stamp(x, y, R, t) {
      const cxg = x / S, cyg = y / S, r = Math.ceil(R);
      for (let gy = Math.floor(cyg) - r; gy <= Math.floor(cyg) + r; gy++) {
        for (let gx = Math.floor(cxg) - r; gx <= Math.floor(cxg) + r; gx++) {
          const d = Math.hypot(gx + 0.5 - cxg, gy + 0.5 - cyg);
          if (d > R) continue;
          const st = 1 - d / (R + 0.5);
          const k = `${gx},${gy}`;
          const c = cells.get(k);
          if (!c) cells.set(k, { x: gx * S, y: gy * S, s: st, t });
          else {
            c.s = Math.max(c.s * Math.max(0, 1 - (t - c.t) / LIFE), st);
            c.t = t;
          }
        }
      }
    }

    function draw() {
      const t = performance.now();
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      cells.forEach((c, k) => {
        const life = LIFE * (0.25 + 0.75 * c.s);
        const age = t - c.t;
        if (age > life) { cells.delete(k); return; }
        cx.fillStyle = c.s * (1 - age / life) > 0.32 ? '#ffffff' : '#c6ff00';
        cx.fillRect(c.x + 0.5, c.y + 0.5, S - 1, S - 1);
      });
      raf = cells.size ? requestAnimationFrame(draw) : 0;
    }

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || body.dataset.view !== 'about') { last = null; return; }
      const t = performance.now();
      const x = e.clientX, y = e.clientY;
      if (last) {
        const dist = Math.hypot(x - last.x, y - last.y);
        const steps = Math.max(1, Math.ceil(dist / (S * 0.5)));
        for (let i = 1; i <= steps; i++) {
          stamp(last.x + (x - last.x) * (i / steps), last.y + (y - last.y) * (i / steps), 3.2, t);
        }
      } else {
        stamp(x, y, 3.2, t);
      }
      last = { x, y };
      if (!raf) raf = requestAnimationFrame(draw);
    });
  })();

  // Animate About showcase canvas
  let animTime = 0;
  function animateAboutCanvas() {
    animTime += 0.016;
    const aboutCanvas = document.getElementById('aboutReelCanvas');
    if (body.dataset.view === 'about' && aboutCanvas && PORTFOLIO_ITEMS[0]) {
      drawSlideCanvas(aboutCanvas, PORTFOLIO_ITEMS[0], 0, animTime);
    }
    requestAnimationFrame(animateAboutCanvas);
  }

  // 9. Custom Blurred Square Cursor
  const cursorEl = document.getElementById('cursor');
  const cursorLabel = document.getElementById('cursorLabel');
  window.addEventListener('pointermove', (e) => {
    if (!cursorEl) return;
    cursorEl.style.transform = `translate3d(${e.clientX + 12}px, ${e.clientY + 12}px, 0)`;
    const target = e.target.closest('[data-cursor]');
    const label = target ? target.dataset.cursor : '';
    if (label) {
      cursorLabel.textContent = label;
      cursorEl.classList.add('on');
    } else {
      cursorEl.classList.remove('on');
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeCase();
    }
  });

  // Initialize All Views
  renderMatrix();
  initGridWall(PORTFOLIO_ITEMS, openLightbox);
  initSphere3D(PORTFOLIO_ITEMS, openLightbox);
  initLab();
  setTimeout(sweepLoop, 1800);
  requestAnimationFrame(animateAboutCanvas);
})();

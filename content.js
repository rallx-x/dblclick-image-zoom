// 더블클릭 이미지 확대 v1.0.2
// - 영상·움짤도 더블클릭하면 확대 (재생·소리는 원래 영상 그대로, Space로 멈춤·재생)
// - 이미지 더블클릭 → 누른 부분을 중심으로 그 자리에서 확대
//   (X·Bluesky·Tumblr는 사진 보기 화면에서만)
// - 다시 더블클릭 / ESC → 원래대로
// - 더 확대/축소: 휠, ↑/↓
// - 손 모양으로 끌어서 상하좌우 이동
// - 확대 중에는 ←/→ 로 사진이 넘어가지 않음
//
// 보안 메모
// - 권한(permissions)을 하나도 쓰지 않음. 저장·전송하는 데이터 없음.
// - 페이지의 글자를 HTML로 끼워 넣지 않음(innerHTML 미사용).
// - 이미지 주소는 http/https/blob/file/data:image 만 허용.
// - 사람이 실제로 한 클릭(isTrusted)에만 반응 → 페이지가 가짜 클릭으로 조작 못 함.
// - 확대 화면은 닫힌 Shadow DOM 안에 만들어서 페이지 CSS·스크립트의 간섭을 막음.
(() => {
  'use strict';
  if (window.__dblZoomLoaded) return;
  window.__dblZoomLoaded = true;

  const FIRST_ZOOM = 2.5;   // 처음 더블클릭했을 때 배율
  const STEP = 1.2;         // 휠/화살표 한 번에 바뀌는 배율
  const MAX = 20;           // 최대 배율
  const MIN_SIZE = 20;      // 이보다 작은 이미지(아이콘 등)는 무시

  let state = null; // 확대 중일 때만 값이 있음

  // ---------- 이미지 찾기 ----------
  function safeSrc(src) {
    if (typeof src !== 'string' || src.length > 8192) return null;
    try {
      const u = new URL(src, location.href);
      if (['http:', 'https:', 'blob:', 'file:'].includes(u.protocol)) return u.href;
      if (u.protocol === 'data:' && /^data:image\/(png|jpe?g|gif|webp|avif|bmp)[;,]/i.test(src)) return src;
    } catch (e) {}
    return null;
  }

  function findImageAt(x, y) {
    let els;
    try { els = document.elementsFromPoint(x, y); } catch (e) { return null; }
    // X의 움짤(GIF)처럼 영상이 '눌리지 않게' 막혀 있으면 위 목록에 안 나와요 → 자리로 직접 찾기
    const under = [...document.querySelectorAll('video')].find(v => {
      if (v.videoWidth <= 0) return false;
      const r = v.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && getComputedStyle(v).visibility !== 'hidden';
    });
    if (under && !els.some(el => el.tagName === 'IMG' && els.indexOf(el) < els.indexOf(under))) {
      if (!els.includes(under)) return { video: under, rect: videoBox(under) };
    }
    for (const el of els) {
      if (state && el === state.host) return null;
      // 영상·움짤(X의 GIF는 사실 영상이에요)
      if (el.tagName === 'VIDEO' && el.videoWidth > 0) return { video: el, rect: videoBox(el) };
      if (el.tagName === 'IMG') {
        const src = safeSrc(el.currentSrc || el.src);
        if (src) return { src, rect: el.getBoundingClientRect(), el };
      }
      let bg = '';
      try { bg = getComputedStyle(el).backgroundImage; } catch (e) {}
      if (bg && bg !== 'none') {
        const m = bg.match(/url\(\s*["']?([^"')]+)["']?\s*\)/);
        const src = m && safeSrc(m[1]);
        if (src) return { src, rect: el.getBoundingClientRect() };
      }
    }
    return null;
  }

  // 영상 칸 안에서 실제 화면이 그려지는 자리 (위아래·양옆 검은 여백 빼고)
  function videoBox(v) {
    const r = v.getBoundingClientRect(), fit = getComputedStyle(v).objectFit;
    const va = v.videoWidth / v.videoHeight, ra = r.width / r.height;
    if (fit === 'fill' || !isFinite(va) || !isFinite(ra)) return r;
    const cover = fit === 'cover';
    let w = r.width, h = r.height;
    if ((va > ra) !== cover) h = w / va; else w = h * va;
    return { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h };
  }

  // 트위터 이미지는 원본 화질 주소로
  function bestUrl(src) {
    try {
      const u = new URL(src);
      if (u.hostname === 'pbs.twimg.com' && u.pathname.startsWith('/media/')) {
        u.searchParams.set('name', 'orig');
        return u.href;
      }
    } catch (e) {}
    return src;
  }

  // ---------- 확대 / 원래대로 ----------
  function zoomIn(hit, cx, cy) {
    const r = hit.rect;

    // 페이지와 분리된 상자(Shadow DOM)
    const host = document.createElement('div');
    host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;';
    const root = host.attachShadow({ mode: 'closed' });

    const style = document.createElement('style');
    style.textContent = `
      .layer{position:fixed;inset:0;background:rgba(0,0,0,0);cursor:grab;overflow:hidden;
             user-select:none;-webkit-user-select:none;transition:background .2s;touch-action:none}
      .layer.dragging{cursor:grabbing}
      .nav{position:absolute;top:50%;width:44px;height:44px;margin-top:-22px;border-radius:50%;border:0;
           background:rgba(15,20,25,.75);color:#fff;cursor:pointer;display:grid;place-items:center;padding:0}
      .nav:hover{background:rgba(39,44,48,.9)}
      .nav svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
      .nav.prev{left:16px}.nav.next{right:16px}
      img,canvas.media{position:absolute;max-width:none;max-height:none;object-fit:contain;
          transform-origin:0 0;transition:transform .2s ease;-webkit-user-drag:none}
      .open{position:absolute;top:14px;right:14px;height:36px;padding:0 14px;border-radius:18px;border:0;background:rgba(15,20,25,.75);color:#fff;font:600 13px/36px system-ui,sans-serif;cursor:pointer}
      .open:hover{background:rgba(39,44,48,.9)}
    `;
    const layer = document.createElement('div');
    layer.className = 'layer';

    // 이미지는 <img>로, 영상·움짤은 원래 영상을 그대로 비춰 그리는 <canvas>로
    const v = hit.video || null;
    const img = document.createElement(v ? 'canvas' : 'img');
    if (v) { img.width = v.videoWidth; img.height = v.videoHeight; img.className = 'media'; }
    else {
      img.draggable = false;
      img.alt = '';
      img.referrerPolicy = 'no-referrer-when-downgrade';
      img.src = hit.src; // 우선 지금 보이는 이미지로 바로 띄우고
    }
    img.style.left = r.left + 'px';
    img.style.top = r.top + 'px';
    img.style.width = r.width + 'px';
    img.style.height = r.height + 'px';

    layer.appendChild(img);
    // 사진 보기 화면(X·Bluesky·Tumblr)에서는 이전·다음 버튼을 따로 둬서 마우스로도 넘길 수 있게
    if (VIEWER_ONLY) {
      for (const [cls, d, dir] of [['prev', 'M15 5l-7 7 7 7', -1], ['next', 'M9 5l7 7-7 7', 1]]) {
        const b = document.createElement('button');
        b.className = 'nav ' + cls;
        b.setAttribute('aria-label', dir < 0 ? 'Previous' : 'Next');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 24 24');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d);
        svg.appendChild(path); b.appendChild(svg);
        b.addEventListener('mousedown', e => e.stopPropagation());
        b.addEventListener('dblclick', e => e.stopPropagation());
        b.addEventListener('click', e => { e.stopPropagation(); if (e.isTrusted) goNext(dir); });
        layer.appendChild(b);
      }
    }
    root.append(style, layer);
    document.documentElement.appendChild(host);

    // 영상: 원래 영상이 계속 재생되고, 그 화면을 매 프레임 따라 그림 (소리·재생은 원래 영상 그대로)
    let raf = 0;
    if (v) {
      const ctx = img.getContext('2d');
      const draw = () => {
        if (!state || state.img !== img) return;
        try {
          if (img.width !== v.videoWidth && v.videoWidth) { img.width = v.videoWidth; img.height = v.videoHeight; }
          ctx.drawImage(v, 0, 0, img.width, img.height);
        } catch (e) {}
        raf = requestAnimationFrame(draw);
      };
      raf = requestAnimationFrame(draw);
    }
    // 원본 화질이 다 불러와지면 바꿔치기 (실패하면 그냥 지금 이미지 유지)
    const full = v ? null : bestUrl(hit.src);
    if (full && full !== hit.src) {
      const pre = new Image();
      pre.onload = () => { if (state && state.img === img) img.src = full; };
      pre.src = full;
    }

    // 구글 이미지 검색처럼 작은 미리보기를 먼저 보여 주고 나중에 원본으로 바꾸는 곳:
    // 원래 그림이 원본으로 바뀌면 확대 화면도 따라서 원본으로 바꿈
    let mo = null;
    if (!v && hit.el) {
      const follow = () => {
        const ns = safeSrc(hit.el.complete && hit.el.currentSrc ? hit.el.currentSrc : hit.el.src);
        if (!ns || ns === img.src || !/^https?:/.test(ns)) return;
        const pre = new Image();
        pre.onload = () => { if (state && state.img === img && pre.naturalWidth >= (img.naturalWidth || 0)) img.src = ns; };
        pre.src = ns;
      };
      mo = new MutationObserver(follow);
      mo.observe(hit.el, {attributes: true, attributeFilter: ['src', 'srcset']});
      hit.el.addEventListener('load', follow);
      mo.off = () => hit.el.removeEventListener('load', follow);
    }
    state = { host, layer, img, r, scale: 1, tx: 0, ty: 0, drag: null, video: v, stop: () => { cancelAnimationFrame(raf); if (mo) { mo.disconnect(); mo.off(); } } };

    requestAnimationFrame(() => {
      if (!state || state.layer !== layer) return;
      layer.style.background = 'rgba(10,10,14,0.92)';
      zoomAt(FIRST_ZOOM, cx, cy, true);
    });

    layer.addEventListener('mousedown', onDown);
    layer.addEventListener('dblclick', (e) => {
      e.preventDefault(); e.stopPropagation();
      zoomOut();
    });
    layer.addEventListener('wheel', onWheel, { passive: false });
    // 오른쪽 클릭: 브라우저 기본 메뉴(이미지 저장·복사)를 그대로 씀 → 원본 화질로 저장·복사됨
    layer.addEventListener('contextmenu', (e) => e.stopPropagation());
    // 원본을 새 탭에서 열기
    const openBtn = document.createElement('button');
    openBtn.className = 'open'; openBtn.textContent = '↗ 원본';
    openBtn.title = 'Open original image in a new tab';
    openBtn.addEventListener('mousedown', e => e.stopPropagation());
    openBtn.addEventListener('dblclick', e => e.stopPropagation());
    openBtn.addEventListener('click', e => {
      e.stopPropagation(); if (!e.isTrusted) return;
      const u = safeSrc(v ? (v.currentSrc || v.src) : img.src);
      if (u && /^https?:/.test(u)) { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.click(); }
    });
    if (!v || /^https?:/.test(v.currentSrc || v.src || '')) layer.appendChild(openBtn);
    window.addEventListener('mousemove', onMove, true);
    window.addEventListener('mouseup', onUp, true);
    window.addEventListener('blur', onUp, true);
  }

  // 화면의 (cx, cy) 지점을 고정한 채로 배율 바꾸기
  function zoomAt(newScale, cx, cy, animate) {
    const s = state;
    if (!s || !isFinite(newScale)) return;
    newScale = Math.max(1, Math.min(MAX, newScale));
    const px = (cx - s.r.left - s.tx) / s.scale;
    const py = (cy - s.r.top - s.ty) / s.scale;
    s.scale = newScale;
    s.tx = cx - s.r.left - px * newScale;
    s.ty = cy - s.r.top - py * newScale;
    if (newScale === 1) { s.tx = 0; s.ty = 0; }
    apply(animate);
  }

  function apply(animate) {
    const s = state;
    if (!s) return;
    s.img.style.transition = animate ? 'transform .2s ease' : 'none';
    s.img.style.transform = `translate(${s.tx}px, ${s.ty}px) scale(${s.scale})`;
  }

  // 확대를 닫고, 사이트의 이전·다음 버튼을 눌러 줌 (못 찾으면 방향키를 보냄)
  function goNext(dir) {
    zoomOut();
    setTimeout(() => {
      const re = dir < 0 ? /prev|이전|前|上一/i : /next|다음|次|下一/i;
      const scope = document.querySelector('[aria-modal="true"]') || document;
      const btn = [...scope.querySelectorAll('button, [role="button"], a')].find(el => re.test(el.getAttribute('aria-label') || '') && el.offsetParent !== null);
      if (btn) btn.click();
      else {
        const key = dir < 0 ? 'ArrowLeft' : 'ArrowRight';
        const opt = {key, code: key, keyCode: dir < 0 ? 37 : 39, which: dir < 0 ? 37 : 39, bubbles: true, cancelable: true};
        (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', opt));
        (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keyup', opt));
      }
    }, 230);
  }

  function zoomOut() {
    if (!state) return;
    const s = state;
    s.scale = 1; s.tx = 0; s.ty = 0;
    apply(true);
    s.layer.style.background = 'rgba(0,0,0,0)';
    window.removeEventListener('mousemove', onMove, true);
    window.removeEventListener('mouseup', onUp, true);
    window.removeEventListener('blur', onUp, true);
    state = null;
    if (s.stop) s.stop();
    setTimeout(() => s.host.remove(), 200);
  }

  // ---------- 끌어서 이동 ----------
  function onDown(e) {
    if (e.button !== 0 || !state) return;
    e.preventDefault();
    state.drag = { x: e.clientX, y: e.clientY, tx: state.tx, ty: state.ty };
    state.layer.classList.add('dragging');
  }
  function onMove(e) {
    if (!state || !state.drag) return;
    state.tx = state.drag.tx + (e.clientX - state.drag.x);
    state.ty = state.drag.ty + (e.clientY - state.drag.y);
    apply(false);
  }
  function onUp() {
    if (!state || !state.drag) return;
    state.drag = null;
    state.layer.classList.remove('dragging');
  }

  // ---------- 휠: 확대·축소 ----------
  let lastX = innerWidth / 2, lastY = innerHeight / 2;
  document.addEventListener('mousemove', (e) => { lastX = e.clientX; lastY = e.clientY; }, { capture: true, passive: true });
  function onWheel(e) {
    e.preventDefault(); e.stopPropagation();
    if (!state) return;
    const f = e.deltaY < 0 ? STEP : 1 / STEP;
    zoomAt(state.scale * f, e.clientX, e.clientY, false);
  }

  // ---------- 사이트별 규칙 ----------
  // X·Bluesky·Tumblr는 사진 보기 화면(뷰어)에서만 작동
  const HOST = location.hostname;
  const IS_X = /(^|\.)(x|twitter)\.com$/.test(HOST);
  const VIEWER_ONLY = IS_X || /(^|\.)(bsky\.app|tumblr\.com)$/.test(HOST);

  function inViewer(target) {
    if (IS_X && /\/(photo|video)\/\d+/.test(location.pathname)) return true;
    return !!(target && target.closest && target.closest('[aria-modal="true"]'));
  }
  function onViewerImage(e) {
    if (!VIEWER_ONLY || state || !e.isTrusted) return false;
    if (!inViewer(e.target)) return false;
    return !!findImageAt(e.clientX, e.clientY);
  }

  // Bluesky·Tumblr는 뷰어에서 이미지를 한 번만 눌러도 뷰어가 닫혀서 더블클릭이 안 됨
  // → 뷰어 안 이미지 위에서는 한 번 클릭으로 닫히지 않게 막음
  //   (바깥 클릭, X 버튼, ESC로는 평소처럼 닫힘)
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
    document.addEventListener(type, (e) => {
      if (e.button !== 0) return;
      try { if (onViewerImage(e)) e.stopPropagation(); } catch (err) {}
    }, true);
  }

  // ---------- 더블클릭 ----------
  document.addEventListener('dblclick', (e) => {
    try {
      if (state || !e.isTrusted || e.button !== 0) return;
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
      const hit = findImageAt(e.clientX, e.clientY);
      // 사진은 사진 보기 화면에서만, 영상·움짤은 타임라인에서도 바로
      if (VIEWER_ONLY && !inViewer(e.target) && !(hit && hit.video)) return;
      if (!hit || hit.rect.width < MIN_SIZE || hit.rect.height < MIN_SIZE) return;
      e.preventDefault(); e.stopPropagation();
      try { window.getSelection().removeAllRanges(); } catch (err) {}
      zoomIn(hit, e.clientX, e.clientY);
    } catch (err) {
      console.warn('[더블클릭 이미지 확대] 오류:', err);
      try { zoomOut(); } catch (e2) {}
    }
  }, true);

  // ---------- 키보드 ----------
  // 확대 중: ↑/↓ 확대·축소, ESC 원래대로, 나머지(←/→ 등)는 뒤 화면으로 안 보냄
  // 단, Ctrl/⌘ 조합(새로고침·탭 닫기 등 브라우저 단축키)은 막지 않음
  document.addEventListener('keydown', (e) => {
    if (!state) return;
    if (e.ctrlKey || e.metaKey) return;
    e.stopPropagation(); e.preventDefault();
    if (e.key === 'Escape') zoomOut();
    else if (e.key === ' ' && state.video) { const v = state.video; if (v.paused) v.play().catch(() => {}); else v.pause(); }
    else if (e.key === 'ArrowUp') zoomAt(state.scale * STEP, lastX, lastY, true);
    else if (e.key === 'ArrowDown') zoomAt(state.scale / STEP, lastX, lastY, true);
  }, true);

  // 페이지 이동(뒤로가기 등)할 때 확대 화면이 남지 않게
  window.addEventListener('pagehide', () => { if (state) { state.host.remove(); state = null; } });
  window.addEventListener('popstate', () => zoomOut());
})();

(() => {
  const head = document.querySelector('[data-head]');
  const btn = document.querySelector('[data-menu-btn]');
  const menu = document.getElementById('menu');

  // Solid header once the hero has scrolled away
  const onScroll = () => head && head.classList.toggle('is-solid', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu
  const setMenu = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.firstElementChild.textContent = open ? 'Close' : 'Menu';
    menu.classList.toggle('open', open);
    document.querySelectorAll('.dd-btn').forEach((x) => x.setAttribute('aria-expanded', 'false'));
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn && btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  // Phone menu: any link closes it
  menu && menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('resize', () => { if (window.innerWidth > 1080 && menu.classList.contains('open')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); btn.focus(); } });

  // Dropdowns
  document.querySelectorAll('.dd-btn').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    document.querySelectorAll('.dd-btn').forEach((x) => x.setAttribute('aria-expanded', 'false'));
    b.setAttribute('aria-expanded', String(open));
  }));
  document.addEventListener('click', (e) => { if (!e.target.closest('.dd')) document.querySelectorAll('.dd-btn').forEach((x) => x.setAttribute('aria-expanded', 'false')); });

  // Close dropdowns after a menu link is used; reopen only after the pointer leaves
  document.querySelectorAll('.dd-panel a, .menu > a').forEach((a) => a.addEventListener('click', () => {
    document.querySelectorAll('.dd-btn').forEach((x) => x.setAttribute('aria-expanded', 'false'));
    head && head.classList.add('dd-off');
    a.blur();
  }));
  document.querySelectorAll('.dd-btn').forEach((d) => ['mouseenter', 'focus', 'click'].forEach((ev) => d.addEventListener(ev, () => head && head.classList.remove('dd-off'))));
  window.addEventListener('pageshow', () => { document.querySelectorAll('.dd-btn').forEach((x) => x.setAttribute('aria-expanded', 'false')); });

  // Portfolio filters
  const grid = document.querySelector('[data-grid]');
  document.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    grid.classList.toggle('is-filtered', f !== 'all');
    grid.querySelectorAll('li').forEach((li) => { li.hidden = f !== 'all' && li.dataset.group !== f; });
  }));

  // Contact form: opens the visitor's email app until a form service is connected
  const form = document.querySelector('[data-form]');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const body = `Name: ${d.get('name')}\nEmail: ${d.get('email')}\nPhone: ${d.get('phone')}\n\n${d.get('message')}`;
    window.location.href = `mailto:Build@MAZconstruction.com?subject=${encodeURIComponent('Project inquiry from ' + d.get('name'))}&body=${encodeURIComponent(body)}`;
    form.querySelector('[data-form-status]').textContent = 'Your email app is opening with your message. Send it from there.';
  });
})();
(() => {
  const s = document.querySelector('[data-slider]');
  if (!s) return;
  const t = s.querySelector('.ts-track');
  t.setAttribute('tabindex', '0'); t.setAttribute('role', 'region'); t.setAttribute('aria-label', 'Client testimonials, scrollable');
  const go = (d) => t.scrollBy({ left: d * t.clientWidth, behavior: 'smooth' });
  s.querySelector('[data-prev]').addEventListener('click', () => go(-1));
  s.querySelector('[data-next]').addEventListener('click', () => go(1));
})();
// Parallax on photos (off when the visitor prefers reduced motion)
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { window.zhParallax = () => {}; return; }
  const BG = '.hero-media img, .ts-slide img, .ph-media:not(.is-contain) img, .zh-split > .zh-media img';
  const INLINE = '.pair-img img, .ab-img img, .st-img img';
  let items = [], ticking = false;
  const collect = () => {
    const phone = window.matchMedia('(max-width: 760px)').matches;
    if (phone) {
      // Phones: whole photos, no zoom or drift (the home hero and testimonial backdrops still move)
      document.querySelectorAll(BG + ', ' + INLINE).forEach((el) => { if (!el.closest('.hero-media, .ts-slide, .para-m')) el.style.transform = ''; });
      document.querySelectorAll('.hero-media img').forEach((el) => { el.style.transform = ''; });
      items = [...document.querySelectorAll('.ts-slide img')].map((el) => ({ el, k: el.closest('.hero-media') ? 0.5 : 0.35, bg: true }))
        .concat([...document.querySelectorAll('.page-hero .ph-media.para-m img')].map((el) => ({ el, k: 0.18, bg: true })));
      return;
    }
    items = [...document.querySelectorAll(BG)].map((el) => ({ el, k: el.closest('.hero-media') ? 0.5 : 0.35, bg: true }))
      .concat([...document.querySelectorAll(INLINE)].map((el) => ({ el, k: 0.09, bg: false })));
  };
  const update = () => {
    const vh = window.innerHeight;
    for (const it of items) {
      const box = (it.bg ? it.el.parentElement : it.el.parentElement).getBoundingClientRect();
      if (box.bottom < -100 || box.top > vh + 100) continue;
      let off = (box.top + box.height / 2 - vh / 2) * -it.k;
      if (it.el.parentElement.classList.contains('keep-top')) {
        const room = Math.max(0, it.el.offsetHeight - box.height);
        off = Math.max(-room, Math.min(0, -window.scrollY * 0.25));
        it.el.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
        continue;
      }
      if (it.bg) { const room = Math.max(0, (it.el.offsetHeight - box.height) / 2); off = Math.max(-room, Math.min(room, off)); }
      it.el.style.transform = it.bg ? `translate3d(0,${off.toFixed(1)}px,0)` : `translate3d(0,${off.toFixed(1)}px,0) scale(1.14)`;
    }
    ticking = false;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.zhParallax = () => { collect(); update(); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => window.zhParallax());
  window.zhParallax();
})();
// Home hero slideshow
(() => {
  let timer = null;
  window.zhSlides = () => {
    clearInterval(timer);
    const box = document.querySelector('[data-slides]');
    if (!box) return;
    const slides = [...box.children];
    if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0;
    timer = setInterval(() => {
      slides[i].classList.remove('is-on');
      i = (i + 1) % slides.length;
      const img = slides[i].querySelector('img');
      if (img) img.loading = 'eager';
      slides[i].classList.add('is-on');
    }, 6000);
  };
  window.zhSlides();
})();
// Scroll cue at the bottom of each page top
(() => {
  window.zhCue = () => {
    document.querySelectorAll('.scroll-cue').forEach((c) => c.remove());
    const first = document.querySelector('main > section, main > .zh > section, main > article > section');
    if (!first) return;
    const host = first.querySelector('.ph-media') || first;
    const onPhoto = (host.classList.contains('hero') || (host.classList.contains('ph-media') && !host.classList.contains('is-contain'))) && host.getBoundingClientRect().top < window.innerHeight - 160;
    const b = document.createElement('button');
    b.className = 'scroll-cue' + (onPhoto ? ' on-photo' : '');
    b.type = 'button';
    b.setAttribute('aria-label', 'Scroll down');
    b.innerHTML = '<span class="sc-label">Scroll</span><span class="sc-line"></span><svg class="sc-arrow" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7"/></svg>';
    b.addEventListener('click', () => {
      const all = [...document.querySelectorAll('main section')];
      const next = all.find((s) => s.getBoundingClientRect().top > first.getBoundingClientRect().bottom - 2);
      const top = (next || first).getBoundingClientRect().top + window.scrollY - (document.querySelector('[data-head]').offsetHeight || 0);
      window.scrollTo({ top: next ? top : first.getBoundingClientRect().bottom + window.scrollY, behavior: 'smooth' });
    });
    document.body.appendChild(b);
  };
  window.addEventListener('scroll', () => document.body.classList.toggle('scrolled', window.scrollY > 80), { passive: true });
  window.zhCue();
})();
// Back to top button
(() => {
  const b = document.createElement('button');
  b.className = 'to-top';
  b.type = 'button';
  b.setAttribute('aria-label', 'Back to top');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true"><path d="M12 20V5M5 11l7-7 7 7"/></svg>';
  b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.appendChild(b);
  const tick = () => b.classList.toggle('show', window.scrollY > 600);
  window.addEventListener('scroll', tick, { passive: true });
  tick();
})();
// Awards carousel: the middle award is big and front, the others rotate around it
(() => {
  const timers = [];
  window.zhAwards = () => {
    timers.forEach(clearInterval); timers.length = 0;
    document.querySelectorAll('.aw-list, .zh-badges').forEach((list) => {
      const items = [...list.children];
      if (items.length < 3) return;
      list.classList.add('aw-carousel');
      let cur = 0;
      const n = items.length;
      const paint = () => items.forEach((el, i) => {
        let d = (i - cur + n) % n;
        if (d > n / 2) d -= n;
        el.dataset.pos = String(d);
        el.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      });
      items.forEach((el, i) => el.addEventListener('click', () => { cur = i; paint(); }));
      paint();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let paused = false;
      list.addEventListener('mouseenter', () => { paused = true; });
      list.addEventListener('mouseleave', () => { paused = false; });
      timers.push(setInterval(() => { if (!paused) { cur = (cur + 1) % n; paint(); } }, 2800));
    });
  };
  window.zhAwards();
})();
// Background drawings: the house once and the kitchen once per page, never repeated
(() => {
  window.zhBackdrops = () => {
    const cands = [...document.querySelectorAll('main .page-hero, main .intro, main .ab-services, main .zh-light, main .zh-dark, main .ts-more, body.is-home main .pair')].filter((x) => !(document.body.classList.contains('is-home') && x.classList.contains('intro')));
    cands.forEach((s) => s.classList.remove('bg-house', 'bg-kitchen'));
    if (!cands.length) return;
    const sections = [...document.querySelectorAll('main section')].filter((x) => !x.closest('.scroll-cue'));
    const last = sections[sections.length - 1];
    if (last && cands.includes(last) && last !== cands[0]) {
      // the closing section before the footer always keeps the house drawing
      last.classList.add('bg-house');
      cands[0].classList.add('bg-kitchen');
      return;
    }
    cands[0].classList.add('bg-house');
    const second = cands.length > 2 ? cands[2] : cands[1];
    if (second && second !== cands[0]) second.classList.add('bg-kitchen');
  };
  window.zhBackdrops();
})();
// Readability: blocks with long paragraphs read left aligned; short copy stays centered
(() => {
  const SKIP = '.aw-row,.aw-first,.tm,.pf-grid,.zh-steps,.zh-svc,.zh-card,.loop,.pair,.lightbox,.pc,.ab-svc,.st,.zh-stepcard,.pair-row,.tq,.ts-slide,blockquote,.band,.zh-black,.zh-char,.hero,.aw-carousel,.cform,.ci-item,.cm,.zh-award-item,footer,.closing,.zh-quote,.pres-q';
  window.zhReading = () => {
    document.querySelectorAll('main .is-reading').forEach((e) => e.classList.remove('is-reading'));
    document.querySelectorAll('main p').forEach((p) => {
      if (p.closest(SKIP) || p.classList.contains('lede')) return;
      const lh = parseFloat(getComputedStyle(p).lineHeight) || 28;
      const hd = p.parentElement.querySelector(':scope>h1,:scope>h2,:scope>h3');
      if (hd && getComputedStyle(hd).textAlign === 'center') return;
      if (p.getBoundingClientRect().height / lh >= 3.5) p.parentElement.classList.add('is-reading');
    });
  };
  window.zhReading();
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(window.zhReading, 200); });
})();
// Awards: load all carousel images up front
document.querySelectorAll('.aw-list img, .zh-badges img').forEach((i) => { i.loading = 'eager'; });
// Read more toggle (phones)
(() => {
  window.zhReadMore = () => document.querySelectorAll('[data-rm-btn]').forEach((b) => {
    if (b.dataset.bound) return; b.dataset.bound = '1';
    const p = b.previousElementSibling;
    b.addEventListener('click', () => {
      const open = !p.classList.contains('is-open');
      p.classList.toggle('is-open', open);
      b.setAttribute('aria-expanded', String(open));
      b.textContent = open ? 'Read less' : 'Read more';
    });
  });
  window.zhReadMore();
})();
// Community photo strips: one photo at a time with clear arrows and a counter
(() => {
  window.zhGal = () => document.querySelectorAll('.cm-strip').forEach((strip) => {
    if (strip.dataset.gal) return; strip.dataset.gal = '1';
    const n = strip.children.length;
    if (n < 2) return;
    const box = document.createElement('div'); box.className = 'cm-gal';
    strip.parentNode.insertBefore(box, strip); box.appendChild(strip);
    const bar = document.createElement('div'); bar.className = 'cm-bar';
    bar.innerHTML = '<button class="cm-arrow cm-prev" type="button" aria-label="Previous photo"></button><span class="cm-count" aria-live="polite">1 / ' + n + ' photos</span><button class="cm-arrow cm-next" type="button" aria-label="Next photo"></button>';
    box.appendChild(bar);
    const count = bar.querySelector('.cm-count');
    const idx = () => { const w = strip.children[0].getBoundingClientRect().width + parseFloat(getComputedStyle(strip).columnGap || 0); return Math.round(strip.scrollLeft / (w || 1)); };
    const go = (d) => { const i = Math.max(0, Math.min(n - 1, idx() + d)); strip.children[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); };
    bar.querySelector('.cm-prev').addEventListener('click', () => go(-1));
    bar.querySelector('.cm-next').addEventListener('click', () => go(1));
    const upd = () => { const i = idx(); count.textContent = (i + 1) + ' / ' + n + ' photos'; bar.querySelector('.cm-prev').disabled = i <= 0; bar.querySelector('.cm-next').disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4; };
    strip.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    window.addEventListener('resize', upd); upd();
    strip.tabIndex = 0; strip.setAttribute('aria-label', 'Photos, use arrow keys');
    strip.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  });
  window.zhGal();
})();

// Photo viewer: full screen, swipe or arrows, counter, big close
(() => {
  let dlg, track, count, prev, next, shots = [], cur = 0, lastFocus = null, pushed = false;
  const build = () => {
    dlg = document.createElement('dialog');
    dlg.className = 'lbx';
    dlg.setAttribute('aria-label', 'Photo viewer');
    dlg.innerHTML = '<div class="lbx-top"><span class="lbx-count" aria-live="polite"></span><button class="lbx-close" type="button" aria-label="Close photos"></button></div>'
      + '<ul class="lbx-track"></ul>'
      + '<div class="lbx-nav"><button class="lbx-arrow lbx-prev" type="button" aria-label="Previous photo"></button><button class="lbx-arrow lbx-next" type="button" aria-label="Next photo"></button></div>';
    document.body.appendChild(dlg);
    track = dlg.querySelector('.lbx-track'); count = dlg.querySelector('.lbx-count');
    prev = dlg.querySelector('.lbx-prev'); next = dlg.querySelector('.lbx-next');
    dlg.querySelector('.lbx-close').addEventListener('click', () => close());
    prev.addEventListener('click', () => go(cur - 1));
    next.addEventListener('click', () => go(cur + 1));
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.addEventListener('close', () => { document.documentElement.classList.remove('lbx-lock'); if (lastFocus) lastFocus.focus({ preventScroll: true }); });
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    window.addEventListener('popstate', () => { if (dlg.open) { pushed = false; close(); } });
    window.addEventListener('resize', () => { if (dlg.open) track.scrollLeft = cur * track.clientWidth; });
  };
  const load = (i) => { const li = track.children[i]; if (li && !li.firstChild.src) li.firstChild.src = li.dataset.src; };
  const sync = () => {
    const i = Math.round(track.scrollLeft / (track.clientWidth || 1));
    cur = Math.max(0, Math.min(shots.length - 1, i));
    count.textContent = (cur + 1) + ' / ' + shots.length;
    prev.disabled = cur === 0; next.disabled = cur === shots.length - 1;
    load(cur); load(cur + 1); load(cur - 1);
  };
  const go = (i) => { if (i < 0 || i >= shots.length) return; track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }); };
  const open = (i) => {
    if (!dlg) build();
    track.innerHTML = shots.map((s) => '<li class="lbx-slide" data-src="' + s.dataset.full + '"><img alt=""></li>').join('');
    [...track.children].forEach((li, n) => { li.firstChild.alt = shots[n].querySelector('img').alt; });
    lastFocus = document.activeElement;
    document.documentElement.classList.add('lbx-lock');
    dlg.showModal();
    track.style.scrollBehavior = 'auto'; track.scrollLeft = i * track.clientWidth; track.style.scrollBehavior = '';
    cur = i; sync();
    try { history.pushState({ lbx: 1 }, ''); pushed = true; } catch (e) { pushed = false; }
  };
  const close = () => { if (!dlg || !dlg.open) return; dlg.close(); if (pushed) { pushed = false; history.back(); } };
  window.zhViewer = () => {
    shots = [...document.querySelectorAll('main .g-btn')];
    shots.forEach((s, n) => { if (s.dataset.vw) return; s.dataset.vw = '1'; s.addEventListener('click', () => open(n)); });
  };
  window.zhViewer();
})();
// YouTube player: opens in a full screen dialog; nothing from YouTube loads until someone presses play
(() => {
  let dlg;
  const close = () => { if (!dlg || !dlg.open) return; dlg.querySelector('.vbx-frame').innerHTML = ''; dlg.close(); document.documentElement.classList.remove('lbx-lock'); };
  const open = (id, start) => {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'vbx'; dlg.setAttribute('aria-label', 'Video');
      dlg.innerHTML = '<button class="vbx-close" type="button" aria-label="Close video"></button><div class="vbx-frame"></div>';
      document.body.appendChild(dlg);
      dlg.querySelector('.vbx-close').addEventListener('click', close);
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
      dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    }
    const q = 'autoplay=1&rel=0&playsinline=1' + (start ? '&start=' + start : '');
    dlg.querySelector('.vbx-frame').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?' + q + '" title="Zappitelli Homes video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    document.documentElement.classList.add('lbx-lock');
    dlg.showModal();
  };
  window.zhVideo = () => document.querySelectorAll('[data-yt]').forEach((b) => {
    if (b.dataset.vb) return; b.dataset.vb = '1';
    b.addEventListener('click', () => open(b.dataset.yt, b.dataset.start));
  });
  window.zhVideo();
})();
// Page titles (h1) on one line on tablets and desktops: shrink the type only as much as needed
(() => {
  window.zhFitTitle = () => {
    document.querySelectorAll('main .ph-title').forEach((h) => {
      if (h.closest('.contact-top')) return;
      h.style.removeProperty('font-size'); h.classList.remove('is-fit');
      if (window.innerWidth < 761) return;
      h.classList.add('is-fit');
      const pcs = getComputedStyle(h.parentElement);
      const box = h.parentElement.clientWidth - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight) - 2;
      let fs = parseFloat(getComputedStyle(h).fontSize);
      while (h.getBoundingClientRect().width > box && fs > 22) { fs -= 1; h.style.setProperty('font-size', fs + 'px', 'important'); }
      if (h.getBoundingClientRect().width > box) { h.classList.remove('is-fit'); h.style.removeProperty('font-size'); }
    });
  };
  window.zhFitTitle();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(window.zhFitTitle);
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(window.zhFitTitle, 150); });
})();
// Phones: a page opened from the menu always starts at the top
(() => {
  try {
    const nt = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (!location.hash && nt && nt.type === 'navigate') {
      requestAnimationFrame(() => { if (window.scrollY > 4) window.scrollTo(0, 0); });
      window.addEventListener('load', () => { if (window.scrollY > 4) window.scrollTo(0, 0); });
    }
  } catch (e) {}
})();

// TEMP EXPERIMENT: shrink all phone headings 10% (remove to revert)
if (window.matchMedia('(max-width:760px)').matches) {
  document.querySelectorAll('main h1, main h2, main h3').forEach(function (el) {
    el.style.setProperty('font-size', (parseFloat(getComputedStyle(el).fontSize) * 0.90) + 'px', 'important');
  });
}

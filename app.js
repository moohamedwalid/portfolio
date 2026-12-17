(() => {
  const intro = document.getElementById('intro');
  if (!intro) return;

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sectionLink = location.hash && location.hash !== '#top';
  const replay = new URLSearchParams(location.search).get('intro') === 'replay';
  const sessionKey = 'portfolio-route-intro-seen';
  const duration = 3600;

  let seen = false;
  try {
    seen = sessionStorage.getItem(sessionKey) === '1';
  } catch {
    // The entrance also works without session storage.
  }

  if (motionPreference.matches || sectionLink || (seen && !replay)) {
    intro.remove();
    return;
  }

  const routeElements = [...intro.querySelectorAll('.intro-route')];
  const pin = intro.querySelector('.intro-pin');
  const pinRing = pin.querySelector('.intro-pin-ring');
  const tm = intro.querySelector('.intro-tm');
  const tagline = intro.querySelector('.intro-tagline');
  const timing = [
    { start: 100, end: 580, mark: 2, easing: [.38, .22, .44, .83] },
    { start: 580, end: 780, bridgeFade: 1050 },
    { start: 780, end: 1670, mark: 0 },
    { start: 1670, end: 1870, bridgeFade: 2120 },
    { start: 1870, end: 2550, mark: 1, easing: [.30, .20, .62, .94] }
  ];

  const listeners = new AbortController();
  const { signal } = listeners;
  let frameId;
  let closed = false;
  let startedAt;
  const fallback = window.setTimeout(() => finish(false), duration + 800);

  function finish(fade = false) {
    if (closed) {
      if (!fade) intro.remove();
      return;
    }
    closed = true;
    cancelAnimationFrame(frameId);
    window.clearTimeout(fallback);
    listeners.abort();
    try {
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // Some browsers restrict session storage.
    }
    if (fade) {
      intro.classList.add('is-out');
      window.setTimeout(() => intro.remove(), 350);
    } else {
      intro.remove();
    }
  }

  intro.addEventListener('click', () => finish(false), { signal });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') finish(false);
  }, { signal });
  document.addEventListener('focusin', event => {
    if (!intro.contains(event.target)) finish(false);
  }, { signal });
  motionPreference.addEventListener('change', event => {
    if (event.matches) finish(false);
  }, { signal });
  window.addEventListener('pagehide', () => finish(false), { signal, once: true });
  window.addEventListener('hashchange', () => {
    if (location.hash && location.hash !== '#top') finish(false);
  }, { signal });

  const clamp = n => Math.min(1, Math.max(0, n));
  const polynomial = (p, a, b) => 3 * (1 - p) ** 2 * p * a + 3 * (1 - p) * p ** 2 * b + p ** 3;
  function ease(p, x1 = .25, y1 = .1, x2 = .25, y2 = 1) {
    const goal = clamp(p);
    if (goal === 0 || goal === 1) return goal;
    let min = 0;
    let max = 1;
    for (let i = 0; i < 14; i++) {
      const mid = (min + max) / 2;
      if (polynomial(mid, x1, x2) < goal) min = mid;
      else max = mid;
    }
    return polynomial((min + max) / 2, y1, y2);
  }

  intro.hidden = false;
  const animation = timing.map((part, index) => ({
    ...part,
    trace: routeElements[index],
    length: routeElements[index].getTotalLength(),
    shape: part.mark === undefined ? null : intro.querySelector('[data-mark="' + part.mark + '"]'),
    mask: part.mark === undefined ? null : intro.querySelector('[data-mask="' + part.mark + '"]'),
    lock: part.mark === undefined ? null : intro.querySelector('[data-lock="' + part.mark + '"]')
  }));

  function placePin(part, progress, opacity, radius = 13) {
    const point = part.trace.getPointAtLength(progress * part.length);
    pin.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')');
    pin.setAttribute('opacity', opacity);
    pinRing.setAttribute('r', radius);
  }

  function animate(now) {
    if (closed) return;
    if (startedAt === undefined) startedAt = now;
    const time = now - startedAt;
    if (time >= duration) {
      finish(true);
      return;
    }

    let active = null;
    for (const part of animation) {
      if (part.complete) continue;
      const fraction = clamp((time - part.start) / (part.end - part.start));
      const progress = part.easing ? ease(fraction, ...part.easing) : fraction;
      const moving = time >= part.start && time < part.end;
      if (moving) active = { part, progress };

      let tail = 0;
      let opacity = 0;
      if (part.mask) {
        const visible = Math.max(0, progress - .068);
        part.mask.setAttribute('stroke-dashoffset', 1 - visible);
        const lock = ease((time - part.end + 22) / 140);
        part.lock.setAttribute('opacity', lock);
        if (lock === 1) {
          part.shape.removeAttribute('mask');
          part.complete = true;
        }
        if (moving) {
          tail = Math.max(0, progress - .22);
          opacity = progress > 0 ? .9 : 0;
        }
      } else if (time >= part.start) {
        opacity = .69 * (1 - ease((time - part.bridgeFade) / 400));
        if (opacity === 0) part.complete = true;
      }

      part.trace.setAttribute('stroke-dashoffset', -tail);
      part.trace.setAttribute('stroke-dasharray', Math.max(0, progress - tail) + ' 2');
      part.trace.setAttribute('opacity', opacity);
    }

    if (active) {
      placePin(active.part, active.progress, ease((time - 80) / 140));
    } else if (time < timing[0].start) {
      placePin(animation[0], 0, ease(time / 130));
    } else if (time < 2830) {
      const decay = ease((time - 2550) / 280, .1, .4, .25, 1);
      placePin(animation[animation.length - 1], 1, 1 - decay, 13 + 12 * decay);
    } else {
      pin.setAttribute('opacity', '0');
    }

    tm.setAttribute('opacity', ease((time - 2450) / 300));
    const reveal = 100 * (1 - ease((time - 2360) / 570, .43, .1, .2, 1));
    tagline.style.clipPath = 'inset(0 0 0 ' + reveal + '%)';
    frameId = requestAnimationFrame(animate);
  }

  frameId = requestAnimationFrame(animate);
})();

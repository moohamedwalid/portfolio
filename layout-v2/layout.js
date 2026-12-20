(() => {
  function openCaseFromHash() {
    if (!/^#p[1-9]$/.test(location.hash)) return;
    const project = document.querySelector(location.hash);
    if (project) project.open = true;
  }
  openCaseFromHash();
  window.addEventListener('hashchange', openCaseFromHash);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#p"]');
    if (link && /^#p[1-9]$/.test(link.hash)) {
      document.getElementById(link.hash.slice(1)).open = true;
    }
  });

  const strip = document.querySelector('.clients-strip');
  const track = strip.querySelector('.clients-track');
  const list = strip.querySelector('.client-list');
  const button = document.querySelector('.motion-switch');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canHover = window.matchMedia('(hover: hover)');
  const duplicate = list.cloneNode(true);
  duplicate.setAttribute('aria-hidden', 'true');
  track.append(duplicate);

  let paused = preference.matches;
  let onScreen = false;
  let frame;
  let previous;
  let position = 0;
  let hovering = false;
  let focused = false;
  let interactingUntil = 0;
  const speed = 34;

  function sync() {
    const running = onScreen && !paused && !hovering && !focused && !document.hidden;
    if (running && frame === undefined) {
      position = strip.scrollLeft;
      previous = undefined;
      frame = requestAnimationFrame(tick);
    } else if (!running && frame !== undefined) {
      cancelAnimationFrame(frame);
      frame = undefined;
    }
  }

  function tick(now) {
    const elapsed = previous === undefined ? 0 : Math.min(now - previous, 60);
    previous = now;
    const cycle = list.getBoundingClientRect().width;
    if (now < interactingUntil || cycle === 0) {
      position = strip.scrollLeft;
    } else {
      position = (position + speed * elapsed / 1000) % cycle;
      strip.scrollLeft = position;
    }
    frame = requestAnimationFrame(tick);
  }

  function setPaused(value) {
    paused = value;
    duplicate.hidden = paused;
    button.setAttribute('aria-label', paused ? 'شغّل حركة العملاء' : 'أوقف حركة العملاء');
    button.title = button.getAttribute('aria-label');
    button.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
    sync();
  }
  button.hidden = false;
  setPaused(paused);
  button.addEventListener('click', () => setPaused(!paused));
  preference.addEventListener('change', event => setPaused(event.matches));

  strip.addEventListener('pointerenter', () => {
    hovering = canHover.matches;
    sync();
  });
  strip.addEventListener('pointerleave', () => { hovering = false; sync(); });
  strip.addEventListener('focusin', () => { focused = true; sync(); });
  strip.addEventListener('focusout', () => { focused = false; sync(); });
  for (const event of ['pointerdown', 'pointerup', 'pointercancel', 'wheel']) {
    strip.addEventListener(event, () => { interactingUntil = performance.now() + 4500; }, { passive: true });
  }
  document.addEventListener('visibilitychange', sync);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  visibility.observe(strip);
})();

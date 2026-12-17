(() => {
  const intro = document.getElementById('intro');
  if (!intro) return;

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sectionLink = location.hash && location.hash !== '#top';
  const replay = new URLSearchParams(location.search).get('intro') === 'replay';
  const sessionKey = 'portfolio-intro-seen';

  let seen = false;
  try {
    seen = sessionStorage.getItem(sessionKey) === '1';
  } catch {
    // Storage can be unavailable in a private or embedded browser.
  }

  if (motionPreference.matches || sectionLink || (seen && !replay)) {
    intro.remove();
    return;
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  const timeout = window.setTimeout(finish, 2700);

  function finish() {
    window.clearTimeout(timeout);
    listeners.abort();
    intro.remove();
    try {
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // The entrance also works without session storage.
    }
  }

  intro.addEventListener('animationend', event => {
    if (event.target === intro && event.animationName === 'intro-open') finish();
  }, { signal });
  intro.addEventListener('click', finish, { signal });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') finish();
  }, { signal });
  document.addEventListener('focusin', event => {
    if (!intro.contains(event.target)) finish();
  }, { signal });
  motionPreference.addEventListener('change', event => {
    if (event.matches) finish();
  }, { signal });
  window.addEventListener('pagehide', finish, { signal, once: true });
  intro.hidden = false;
})();

/* Shares the existing theme preference; the walkthrough needs no status API. */
(() => {
  const root = document.documentElement;
  const button = document.getElementById('build-theme');
  try {
    const stored = localStorage.getItem('lab-theme');
    if (stored === 'light' || stored === 'dark') root.dataset.theme = stored;
  } catch { /* System preference remains usable when storage is unavailable. */ }
  const current = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  const label = () => { button.textContent = current() === 'dark' ? 'Light theme' : 'Dark theme'; };
  button.hidden = false;
  label();
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', label);
  button.addEventListener('click', () => {
    root.dataset.theme = current() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('lab-theme', root.dataset.theme); } catch { /* Optional preference. */ }
    label();
  });
})();

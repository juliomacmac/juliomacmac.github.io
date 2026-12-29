/* Enhance the inline Altium viewer without depending on its iframe internals. */
document.querySelectorAll('[data-viewer-shell]').forEach(shell => {
  const button = shell.querySelector('[data-viewer-expand]');
  const status = shell.querySelector('[data-viewer-status]');
  if (!button || !status || !document.fullscreenEnabled || !shell.requestFullscreen) return;
  button.hidden = false;
  const sync = () => {
    const expanded = document.fullscreenElement === shell;
    button.textContent = expanded ? 'Exit full screen' : 'Full screen';
    button.setAttribute('aria-pressed', String(expanded));
  };
  document.addEventListener('fullscreenchange', sync);
  button.addEventListener('click', async () => {
    status.textContent = '';
    try {
      if (document.fullscreenElement === shell) await document.exitFullscreen();
      else await shell.requestFullscreen();
    } catch {
      status.textContent = 'Full screen is unavailable in this browser window.';
    }
    sync();
  });
  sync();
});

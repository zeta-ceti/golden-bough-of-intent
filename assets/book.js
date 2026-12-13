// The three header panels share the same space on a phone.
(() => {
  const header = document.querySelector('.app-header');
  const panels = [...header.querySelectorAll('details')];
  function closeExcept(active) {
    for (const panel of panels) if (panel !== active) panel.open = false;
  }
  for (const panel of panels) {
    panel.addEventListener('toggle', () => {
      if (panel.open) closeExcept(panel);
    });
  }
  document.addEventListener('click', event => {
    closeExcept(event.target.closest('a') ? null : event.target.closest('details'));
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const panel = panels.find(item => item.open);
    if (panel) {
      panel.open = false;
      panel.querySelector('summary').focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) closeExcept(null);
  });

  // Leave the small-screen diagram in normal document flow. Load the optional
  // viewer only on request, and stop its playback when the panel is closed.
  const guide = document.querySelector('#media-guide');
  if (!guide) return;
  const stage = guide.querySelector('.archify-stage');
  const wide = matchMedia('screen and (min-width: 68rem)');
  const notes = document.querySelector('#show-notes');
  if (location.protocol === 'file:') {
    // Local files do not always share an origin for browser downloads.
    const source = guide.querySelector('[download]');
    source.removeAttribute('download');
    source.target = '_blank';
    source.rel = 'noopener';
    source.textContent = '図の元データを開く（JSON・別タブ）';
  }
  function updateLinks() {
    const theme = document.documentElement.dataset.themeMode === 'light' ? 'light' : 'dark';
    for (const link of guide.querySelectorAll('.explore-links a')) {
      const path = link.getAttribute('href').split(/[?#]/)[0];
      link.setAttribute('href', path + '?theme=' + theme + link.hash);
    }
  }
  function showDiagram() {
    if (!guide.open || !notes.checked) {
      stage.replaceChildren();
      return;
    }
    if (!wide.matches || stage.firstChild) return;
    const frame = document.createElement('iframe');
    frame.title = '図解2　反権威型権威の内部構造（Archify）';
    frame.src = guide.querySelector('.explore-links a').href;
    stage.append(frame);
  }
  updateLinks();
  document.addEventListener('ui-theme-change', updateLinks);
  guide.addEventListener('toggle', showDiagram);
  wide.addEventListener('change', showDiagram);
  notes.addEventListener('change', showDiagram);
})();

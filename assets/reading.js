/* Reading controls. Fragment links retain native behavior, including without JS. */
(() => {
  'use strict';

  const root = document.documentElement;
  const bar = document.querySelector('.reader-bar');
  const header = bar?.closest('.app-header') || bar;
  if (!bar) return;

  const locationDisplay = bar.querySelector('.reader-location');
  const chapterName = bar.querySelector('.reader-chapter');
  const percent = bar.querySelector('.reader-percent');
  const progress = bar.querySelector('.reader-progress');
  const tocLinks = [...bar.querySelectorAll('.reading-toc a[href^="#"]')]
    .map(link => ({ link, target: fragmentTarget(link.hash) }));
  const settings = bar.querySelector('.reader-settings');
  const chapters = [...document.querySelectorAll('[data-reading-chapter][id]')]
    .map(section => ({ section, heading: section.querySelector('h2') }))
    .filter(({ heading }) => heading);

  const style = document.querySelector('[data-reading-style-choice]');
  const authorStyle = root.dataset.readingStyle === 'cyber' ? 'cyber' : 'paper';
  root.dataset.readingStyle = authorStyle;
  style.options[0].label = '作者指定';
  style.options[0].textContent = `作者指定（${authorStyle === 'cyber' ? 'サイバー' : '抑制'}）`;
  style.addEventListener('change', () => {
    root.dataset.readingStyle = style.value || authorStyle;
  });

  settings.querySelectorAll('[data-reading-size]').forEach(select => {
    select.addEventListener('change', () => {
      const line = header.getBoundingClientRect().bottom + 24;
      // The settings popover can cover the reading column in a narrow viewport.
      // Anchor to the visible paragraph behind it, including gaps above a heading.
      const blocks = document.querySelectorAll(
        '.reading-content section > *, #opening, .entry p, .overview a, .endnote, #next'
      );
      const anchor = [...blocks].find(block => {
        const rect = block.getBoundingClientRect();
        return rect.height && rect.bottom > line;
      });
      const top = anchor?.getBoundingClientRect().top;
      root.style.setProperty(`--reading-${select.dataset.readingSize}-scale`, select.value);
      if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - top);
    });
  });

  const introduction = chapterName.textContent;
  let frame;
  let active;
  let jump;

  function fragmentTarget(hash) {
    const fragment = hash.slice(1);
    try {
      return document.getElementById(decodeURIComponent(fragment));
    } catch (_) {
      return document.getElementById(fragment);
    }
  }

  function updatePosition() {
    frame = undefined;
    const { scrollHeight, clientHeight, scrollTop } = document.scrollingElement;
    const range = scrollHeight - clientHeight;
    const atEnd = range > 0 && scrollTop >= range - 1;
    const value = atEnd ? 100 : Math.max(0, Math.floor(100 * scrollTop / Math.max(1, range)));
    if (jump && jump.scrollTop !== scrollTop) jump = undefined;
    const line = Math.max(0, header.getBoundingClientRect().bottom) + 24;
    const reached = chapters.findLast(({ section }) => section.getBoundingClientRect().top <= line);
    const chapter = atEnd ? jump?.chapter ?? chapters.at(-1) : reached;

    progress.value = value;
    percent.textContent = `${value}%`;
    if (chapter === active) return;
    active = chapter;
    chapterName.textContent = chapter?.section.dataset.short || chapter?.heading.textContent.trim() || introduction;
    chapterName.title = chapterName.textContent;
    tocLinks.forEach(({ link, target }) => {
      if (chapter && target === chapter.section) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function schedulePosition() {
    if (frame === undefined) frame = requestAnimationFrame(updatePosition);
  }

  function recordJump(hash) {
    const target = fragmentTarget(hash)?.closest('[data-reading-chapter]');
    const chapter = chapters.find(({ section }) => section === target);
    jump = chapter ? { chapter, scrollTop: document.scrollingElement.scrollTop } : undefined;
    schedulePosition();
  }

  const resize = new ResizeObserver(schedulePosition);
  resize.observe(header);
  resize.observe(document.querySelector('.reading-shell'));
  window.addEventListener('scroll', schedulePosition, { passive: true });
  window.addEventListener('hashchange', () => recordJump(window.location.hash));
  window.addEventListener('pageshow', () => recordJump(window.location.hash));

  // Activating the current fragment does not dispatch hashchange.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    requestAnimationFrame(() => recordJump(link.hash));
  });

  locationDisplay.hidden = false;
  progress.hidden = false;
  settings.hidden = false;
  schedulePosition();
})();

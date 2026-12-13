/* Base palettes; preserve semantic colors and all application data. */
(() => {
  'use strict';
  const groups = [
    {label: "ダーク", polarity: "dark", options: [
      ["mono-color", "モノトーン＋カラー"],
      ["forest-teal", "深緑"],
      ["midnight-blue", "ミッドナイトブルー"],
      ["slate", "スレート"],
      ["graphite", "グラファイト"],
      ["plum", "プラム"],
      ["olive-gray", "オリーブグレー"],
      ["warm-charcoal", "ウォームチャコール"],
    ]},
    {label: "中間", polarity: "light", options: [
      ["gray", "グレー"],
      ["medium-gray", "ミディアムグレー"],
      ["blue-gray", "ブルーグレー"],
      ["sage", "セージ"],
    ]},
    {label: "ライト", polarity: "light", options: [
      ["white", "ホワイト"],
      ["paper-white", "ペーパーホワイト"],
      ["warm-paper", "ウォームペーパー"],
      ["mist-blue", "ミストブルー"],
    ]},
  ];
  const choices = new Map(groups.flatMap(group => group.options.map(([id]) => [id, group.polarity])));
  const aliases = new Map([['deep-indigo', 'midnight-blue'], ['deep-ocean', 'midnight-blue']]);
  const defaultTheme = 'graphite';
  const storageKey = 'golden-bough-theme-v1';
  const root = document.documentElement;
  function resolveTheme(value) {
    const theme = aliases.get(value) ?? value;
    return choices.has(theme) ? theme : undefined;
  }
  function saveTheme(theme) {
    try { localStorage.setItem(storageKey, theme); } catch (_) { /* URL still works */ }
  }
  function updateUrl(theme) {
    const url = new URL(location.href);
    url.searchParams.set('theme', theme);
    try { history.replaceState(history.state, '', url); } catch (_) { /* restrictive local origin */ }
  }
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch (_) { /* file/storage restrictions */ }
  const requested = new URL(location.href).searchParams.get('theme');
  let current = resolveTheme(requested) ?? resolveTheme(root.dataset.theme) ?? resolveTheme(saved) ?? defaultTheme;
  root.dataset.theme = current;
  root.dataset.themeMode = choices.get(current);
  if (aliases.has(requested)) updateUrl(current);
  if (aliases.has(saved)) saveTheme(resolveTheme(saved));
  function decorateLinks() {
    if (current === defaultTheme && !new URL(location.href).searchParams.has('theme')) return;
    document.querySelectorAll('a[href]').forEach(link => {
      const raw = link.getAttribute('href');
      if (!raw || raw.startsWith('#') || link.closest('.exploration') || /^[a-z][a-z\d+.-]*:/i.test(raw) || raw.startsWith('//')) return;
      const url = new URL(raw, location.href);
      if (!url.pathname.endsWith('.html')) return;
      // Keep relative URLs portable, including existing query parameters/fragments.
      const [pathAndQuery, hash] = raw.split('#');
      const [path, query = ''] = pathAndQuery.split('?');
      const params = new URLSearchParams(query);
      params.set('theme', current);
      link.setAttribute('href', path + '?' + params + (hash !== undefined ? '#' + hash : ''));
    });
  }
  function mountFinish(settings) {
    const existing = settings.querySelector('[data-default-finish]');
    if (existing) {
      existing.value = root.dataset.uiFinish === 'cyber' ? 'cyber' : 'quiet';
      existing.addEventListener('change', () => { root.dataset.uiFinish = existing.value; });
      return;
    }
    if (settings.querySelector('select')) return;
    const field = document.createElement('div');
    field.className = 'display-settings-field';
    const label = document.createElement('label');
    label.htmlFor = 'ui-display-finish';
    label.textContent = '演出';
    const select = document.createElement('select');
    select.id = label.htmlFor;
    select.add(new Option('抑制', 'quiet'));
    select.add(new Option('サイバー', 'cyber'));
    select.value = root.dataset.uiFinish === 'cyber' ? 'cyber' : 'quiet';
    select.addEventListener('change', () => {
      root.dataset.uiFinish = select.value;
    });
    field.append(label, select);
    settings.prepend(field);
  }
  function mount() {
    const settings = document.querySelector('.display-settings-options');
    if (settings) mountFinish(settings);
    if (settings?.parentElement.matches('details')) {
      settings.parentElement.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !settings.parentElement.open) return;
        settings.parentElement.open = false;
        settings.parentElement.querySelector('summary').focus();
        event.stopPropagation();
      });
    }
    const host = settings || document.querySelector('[data-base-theme-host]') || document.querySelector('.app-header') || document.querySelector('.hero .catalog-shell') || document.querySelector('header') || document.querySelector('main') || document.body;
    const existing = settings?.querySelector('.theme-picker');
    const label = existing || document.createElement('label');
    label.className = 'theme-picker';
    if (!existing) label.append('基調色');
    const select = existing?.querySelector('select') || document.createElement('select');
    select.replaceChildren();
    select.setAttribute('aria-label', '基調色');
    for (const {label, options} of groups) {
      const group = document.createElement('optgroup');
      group.label = label + '（' + options.length + '色）';
      for (const [value, text] of options) group.append(new Option(text, value));
      select.append(group);
    }
    select.value = current;
    select.disabled = false;
    if (!existing) {
      label.append(select);
      if (settings) host.prepend(label);
      else host.append(label);
    }
    select.addEventListener('change', () => {
      current = select.value; root.dataset.theme = current;
      root.dataset.themeMode = choices.get(current);
      saveTheme(current);
      updateUrl(current);
      decorateLinks();
      document.dispatchEvent(new CustomEvent("ui-theme-change", {detail:{theme:current}}));
    });
    decorateLinks();
    const header = document.querySelector('.app-header');
    if (header) {
      const updateHeaderHeight = () => root.style.setProperty('--app-header-height', header.getBoundingClientRect().height + 'px');
      new ResizeObserver(updateHeaderHeight).observe(header);
      updateHeaderHeight();
      document.addEventListener('focusin', event => {
        const target = event.target;
        if (header.contains(target) || target.matches('.skip-link')) return;
        const gap = header.getBoundingClientRect().bottom + 6 - target.getBoundingClientRect().top;
        if (gap > 0 && window.scrollY > 0) window.scrollBy(0, -gap);
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();

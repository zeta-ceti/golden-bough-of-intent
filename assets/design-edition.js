/* Switch the edition in place, leaving the document and its state mounted. */
(() => {
  'use strict';
  const root = document.documentElement;
  const outline = 'color-outline';
  function mount() {
    const buttons = document.querySelectorAll('.design-edition button');
    if (buttons.length !== 2) return;

    function indicate(isOutline) {
      buttons[0].setAttribute('aria-pressed', String(!isOutline));
      buttons[1].setAttribute('aria-pressed', String(isOutline));
    }

    buttons.forEach((button, index) => {
      button.disabled = false;
      // Pointer switching keeps the current text selection and editing focus.
      button.addEventListener('mousedown', event => event.preventDefault());
      button.addEventListener('click', event => {
        event.stopPropagation();
        const isOutline = index === 1;
        if (isOutline === (root.dataset.design === outline)) return;
        if (isOutline) root.dataset.design = outline;
        else delete root.dataset.design;
        indicate(isOutline);
        document.dispatchEvent(new CustomEvent('ui-design-change', {detail: {outline: isOutline}}));
      });
    });
    indicate(root.dataset.design === outline);

  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once: true});
  else mount();
})();

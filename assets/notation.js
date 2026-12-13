// MathML is already in the document. One source viewer serves the whole volume.
(() => {
  const example = document.querySelector('[data-rate]');
  if (example) {
    const inputs = [...example.querySelectorAll('input')];
    const result = example.querySelector('output');
    const sign = n => n > 0 ? '+' + n : String(n).replace('-', '−');
    function update() {
      const [g, d, f] = inputs.map(input => {
        input.previousElementSibling.textContent = input.value;
        return input.valueAsNumber;
      });
      const change = g - d - f;
      result.firstElementChild.textContent = `変化率　${g} − ${d} − ${f} ＝ ${sign(change)}`;
      result.lastElementChild.textContent = change === 0
        ? '密度は 8 のままです。'
        : `密度は 8 から ${8 + change} に${change > 0 ? '増え' : '減り'}ます。`;
    }
    example.addEventListener('input', update);
    example.querySelector('button').addEventListener('click', () => {
      for (const input of inputs) input.value = input.defaultValue;
      update();
    });
    update();
    example.hidden = false;
  }

  const dialog = document.createElement('dialog');
  if (!dialog.showModal) return;
  dialog.className = 'tex-viewer';
  dialog.setAttribute('aria-labelledby', 'tex-name');
  dialog.innerHTML = `<form method="dialog">
    <label id="tex-name" for="tex-value">数式の原文（LaTeX）</label>
    <textarea readonly id="tex-value" rows="5" spellcheck="false" autofocus></textarea>
    <div><button type="button">コピー</button><button>閉じる</button></div>
    <p role="status"></p>
  </form>`;
  document.body.append(dialog);
  const field = dialog.querySelector('textarea');
  const status = dialog.querySelector('[role="status"]');

  for (const item of document.querySelectorAll('article [data-tex]')) {
    const control = document.createElement('button');
    control.type = 'button';
    control.setAttribute('aria-haspopup', 'dialog');
    control.setAttribute('aria-label', '数式の原文を開く ' + item.title);
    control.className = 'tex-open';
    if (item.classList.contains('display-math')) control.textContent = 'TeX';
    item.append(control);
    item.addEventListener('click', event => {
      if (event.detail && window.getSelection()?.type === 'Range') return;
      field.value = item.title;
      status.textContent = '';
      dialog.showModal();
      field.select();
    });
  }
  dialog.querySelector('[type="button"]').addEventListener('click', async () => {
    const source = field.value;
    let copied = false;
    try {
      await navigator.clipboard.writeText(source);
      copied = true;
    } catch {
      field.focus();
      field.select();
      try { copied = document.execCommand('copy'); } catch { /* Keep the text selected. */ }
    }
    if (dialog.open && source === field.value) {
      status.textContent = copied ? 'コピーしました。' : '選択された原文を手動でコピーしてください。';
    }
  });
})();

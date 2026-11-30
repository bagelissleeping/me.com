(() => {
  document.querySelectorAll('[data-prototype]').forEach(section => {
    const player = section.querySelector('[data-prototype-player]');
    const frame = section.querySelector('[data-prototype-frame]');
    const expand = section.querySelector('[data-prototype-expand]');
    const close = section.querySelector('[data-prototype-close]');
    const open = section.querySelector('[data-prototype-open]');
    const more = section.querySelector('.prototype-more');
    const choices = [...section.querySelectorAll('[data-prototype-route]')];
    let selected = choices[0].dataset.prototypeRoute;

    function select(key) {
      selected = key;
      choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.prototypeRoute === key)));
      open.href = section.dataset.source + '#' + key;
    }
    function navigate() {
      frame.contentWindow.postMessage({ type: 'prototype:navigate', route: selected }, '*');
    }
    function collapse() {
      if (!player.matches(':modal')) return;
      more.open = false;
      player.close();
      player.show();
      document.body.classList.remove('prototype-modal-open');
      expand.hidden = false;
      close.hidden = true;
      expand.focus({ preventScroll: true });
    }
    frame.addEventListener('load', navigate);
    choices.forEach(button => button.addEventListener('click', () => {
      select(button.dataset.prototypeRoute);
      navigate();
    }));
    expand.addEventListener('click', () => {
      more.open = false;
      player.close();
      player.showModal();
      document.body.classList.add('prototype-modal-open');
      expand.hidden = true;
      close.hidden = false;
      close.focus();
    });
    close.addEventListener('click', collapse);
    player.addEventListener('cancel', event => { event.preventDefault(); collapse(); });
    section.querySelector('[data-prototype-reset]').addEventListener('click', () => {
      more.open = false;
      frame.contentWindow.postMessage({ type: 'prototype:reset' }, '*');
    });
    open.addEventListener('click', () => { more.open = false; });
    addEventListener('message', event => {
      if (event.source !== frame.contentWindow) return;
      if (event.data.type === 'prototype:route') select(event.data.route);
      if (event.data.type === 'prototype:escape') collapse();
    });
  });
})();

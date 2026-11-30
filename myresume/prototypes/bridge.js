// Keep the uploaded prototype's navigation in sync with its portfolio viewer.
(() => {
  const navigationName = document.currentScript.dataset.navigate;
  const navigate = window[navigationName];
  window[navigationName] = (key, ...args) => {
    navigate(key, ...args);
    parent.postMessage({ type: 'prototype:route', route: key }, '*');
  };
  addEventListener('message', event => {
    if (event.source !== parent) return;
    if (event.data.type === 'prototype:navigate') window[navigationName](event.data.route);
    if (event.data.type === 'prototype:reset') location.reload();
  });
  addEventListener('keydown', event => {
    if (event.key === 'Escape') parent.postMessage({ type: 'prototype:escape' }, '*');
  });
})();

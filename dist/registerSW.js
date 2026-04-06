if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const isElectron = navigator.userAgent.includes('Electron') || window.location.protocol === 'file:';
    if (isElectron) return;
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}

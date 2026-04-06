export const isElectronDesktopRuntime = () => {
  if (typeof window === 'undefined') return false;

  const hasBridge = Boolean(window.desktop?.isElectron);
  const isElectronUa =
    typeof navigator !== 'undefined' && navigator.userAgent.includes('Electron');
  const isFileProtocol = window.location.protocol === 'file:';

  return hasBridge || isElectronUa || isFileProtocol;
};

export const toDesktopRoute = (path = '/') => {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `#${normalized}`;
};

export const redirectToRoute = (path = '/') => {
  if (typeof window === 'undefined') return;

  if (isElectronDesktopRuntime()) {
    window.location.hash = toDesktopRoute(path);
    return;
  }

  window.location.href = path;
};

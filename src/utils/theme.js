import { safeLocalStorageGet, safeLocalStorageSet } from './safeStorage';

export const DEFAULT_THEME = 'cyber';
export const THEME_STORAGE_KEY = 'lexachat-theme';

export const readStoredTheme = () =>
  safeLocalStorageGet(THEME_STORAGE_KEY, DEFAULT_THEME) || DEFAULT_THEME;

export const applyThemeToDocument = (theme = DEFAULT_THEME) => {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme || DEFAULT_THEME);
};

export const persistTheme = (theme = DEFAULT_THEME) => {
  safeLocalStorageSet(THEME_STORAGE_KEY, theme || DEFAULT_THEME);
  applyThemeToDocument(theme || DEFAULT_THEME);
};

const HOME_SCROLL_STORAGE_KEY = 'confera_home_scroll_y';

/**
 * In-memory flag (resets to false on every full page load or refresh).
 * Only becomes true when HomePage unmounts due to an actual SPA navigation away from '/'.
 */
let leftHomeInSpa = false;

export const markLeftHomeInSpa = (scrollY: number) => {
  // Ignore React 18 StrictMode dev-only remounts where the URL is still '/'
  if (typeof window !== 'undefined' && window.location.pathname === '/') {
    return;
  }
  leftHomeInSpa = true;
  sessionStorage.setItem(HOME_SCROLL_STORAGE_KEY, String(Math.round(scrollY)));
};

export const canRestoreHomeScrollInSpa = (): boolean => leftHomeInSpa;

export const peekHomeScrollInSpa = (): number | null => {
  if (!leftHomeInSpa) return null;
  const raw = sessionStorage.getItem(HOME_SCROLL_STORAGE_KEY);
  const savedY = raw !== null ? Number(raw) : NaN;
  return Number.isFinite(savedY) && savedY > 0 ? savedY : null;
};

export const clearHomeScroll = () => {
  leftHomeInSpa = false;
  sessionStorage.removeItem(HOME_SCROLL_STORAGE_KEY);
};

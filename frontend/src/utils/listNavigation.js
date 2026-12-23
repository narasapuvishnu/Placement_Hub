export const rememberListScroll = (key) => {
  sessionStorage.setItem(key, String(window.scrollY));
};

export const restoreListScroll = (key) => {
  const savedPosition = sessionStorage.getItem(key);
  if (savedPosition === null) return;

  sessionStorage.removeItem(key);
  requestAnimationFrame(() => window.scrollTo(0, Number(savedPosition)));
};
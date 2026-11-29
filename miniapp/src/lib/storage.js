export const storage = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(`hh:${key}`);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`hh:${key}`, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  },
};

const memoryStorage = new Map();

export const safeStorage = {
  getItem(key) {
    try {
      const value = window.localStorage.getItem(key);
      if (value !== null) {
        memoryStorage.set(key, value);
        return value;
      }
    } catch {
      return memoryStorage.has(key) ? memoryStorage.get(key) : null;
    }

    return memoryStorage.has(key) ? memoryStorage.get(key) : null;
  },

  setItem(key, value) {
    const storedValue = String(value);
    memoryStorage.set(key, storedValue);
    try {
      window.localStorage.setItem(key, storedValue);
      return true;
    } catch {
      return false;
    }
  },

  removeItem(key) {
    memoryStorage.delete(key);
    try {
      window.localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  },
};

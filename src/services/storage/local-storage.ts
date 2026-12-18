export const getSaved = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const save = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const STORAGE_KEYS = {
  notes: "pt_notes",
  tasks: "pt_tasks",
  favorites: "pt_favorites",
  history: "pt_history",
  theme: "pt_theme",
};
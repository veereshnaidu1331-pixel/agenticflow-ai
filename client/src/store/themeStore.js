import { create } from 'zustand';

export const useThemeStore = create((set, get) => ({
  theme: 'dark', // 'light' | 'dark'

  initTheme: () => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('agentflow_theme');
    const initialTheme = stored ? stored : 'dark';
    
    set({ theme: initialTheme });
    applyThemeToDOM(initialTheme);
  },

  setTheme: (newTheme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('agentflow_theme', newTheme);
    }
    set({ theme: newTheme });
    applyThemeToDOM(newTheme);
  },

  toggleTheme: () => {
    const current = get().theme;
    const next = current === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
}));

function applyThemeToDOM(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
  }
}

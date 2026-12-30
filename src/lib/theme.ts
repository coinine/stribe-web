export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'stribe_theme';

export function getStoredTheme(): ThemePreference {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') {
      return raw;
    }
  } catch {
    // Ignore storage restriction errors (e.g. private browsing)
  }
  return 'system';
}

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveTheme(pref: ThemePreference, systemTheme: ResolvedTheme): ResolvedTheme {
  return pref === 'system' ? systemTheme : pref;
}

export function applyThemeMeta(pref: ThemePreference): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) return;
  meta.setAttribute('content', pref === 'system' ? 'light dark' : pref);
}

export function setThemePreference(pref: ThemePreference): void {
  applyThemeMeta(pref);
  try {
    if (pref === 'system') {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, pref);
    }
  } catch {
    // Theme still applies to <meta> even if persistence is blocked
  }
}

/**
 * Two-state header toggle logic strictly following modern-web-guidance `dark-mode-toggle`:
 * - Target = opposite of currently rendered scheme.
 * - If target matches current system preference, remove stored override so site follows OS again.
 * - Otherwise persist target literally ("light" or "dark").
 */
export function computeTwoStateToggleNext(
  currentPref: ThemePreference,
  systemTheme: ResolvedTheme,
): ThemePreference {
  const rendered = resolveTheme(currentPref, systemTheme);
  const target: ResolvedTheme = rendered === 'dark' ? 'light' : 'dark';
  return target === systemTheme ? 'system' : target;
}

export function subscribeThemeChanges(
  onSystemChange: (sys: ResolvedTheme) => void,
  onStorageChange: (pref: ThemePreference) => void,
): () => void {
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  const handleMedia = (e: MediaQueryListEvent) => {
    onSystemChange(e.matches ? 'dark' : 'light');
  };
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      const next = getStoredTheme();
      applyThemeMeta(next);
      onStorageChange(next);
    }
  };
  mql.addEventListener('change', handleMedia);
  window.addEventListener('storage', handleStorage);
  return () => {
    mql.removeEventListener('change', handleMedia);
    window.removeEventListener('storage', handleStorage);
  };
}

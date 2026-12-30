import { useEffect, useState } from 'react';
import { DocsPage } from './components/DocsPage';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { I18nProvider, useI18n } from './lib/i18n';
import { useRouter } from './lib/router';
import {
  applyThemeMeta,
  getStoredTheme,
  getSystemTheme,
  setThemePreference,
  subscribeThemeChanges,
  type ResolvedTheme,
  type ThemePreference,
} from './lib/theme';

function AppShell() {
  const { t } = useI18n();
  const { route, navigate } = useRouter();
  const [themePref, setThemePref] = useState<ThemePreference>(getStoredTheme);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);

  useEffect(() => {
    applyThemeMeta(themePref);
  }, [themePref]);

  useEffect(() => {
    return subscribeThemeChanges(setSystemTheme, setThemePref);
  }, []);

  const handleThemeChange = (next: ThemePreference) => {
    setThemePref(next);
    setThemePreference(next);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link">
        {t('跳转到正文', 'Skip to main content')}
      </a>

      <Navbar
        route={route}
        onNavigate={navigate}
        themePref={themePref}
        systemTheme={systemTheme}
        onThemeChange={handleThemeChange}
      />

      <main id="main-content" className="flex-1">
        {route.page === 'docs' ? (
          <DocsPage slug={route.slug} onNavigate={navigate} />
        ) : (
          <LandingPage onNavigate={navigate} />
        )}
      </main>

      <Footer
        onNavigate={navigate}
        themePref={themePref}
        systemTheme={systemTheme}
        onThemeChange={handleThemeChange}
      />
    </div>
  );
}

export function App() {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  );
}

export default App;

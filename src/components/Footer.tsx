import { Monitor, Moon, Sun } from 'lucide-react';
import { DOC_PAGES } from '../data/docsContent';
import { useI18n } from '../lib/i18n';
import { routeHref, type AppRoute } from '../lib/router';
import type { ResolvedTheme, ThemePreference } from '../lib/theme';
import { StribeMark } from './Icons';

interface FooterProps {
  onNavigate: (next: AppRoute) => void;
  themePref: ThemePreference;
  systemTheme: ResolvedTheme;
  onThemeChange: (next: ThemePreference) => void;
}

export function Footer({ onNavigate, themePref, systemTheme, onThemeChange }: FooterProps) {
  const { t } = useI18n();

  const handleLink = (ev: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    ev.preventDefault();
    onNavigate(target);
  };

  const systemResolvedLabel =
    systemTheme === 'dark' ? t('当前深色', 'currently dark') : t('当前浅色', 'currently light');

  const themeOptions: Array<{
    value: ThemePreference;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      value: 'system',
      label: `${t('跟随系统', 'System')} (${systemResolvedLabel})`,
      icon: <Monitor className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      value: 'light',
      label: t('浅色', 'Light'),
      icon: <Sun className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      value: 'dark',
      label: t('深色', 'Dark'),
      icon: <Moon className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand & License */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <StribeMark className="h-6 w-6 shrink-0" />
              <span className="text-sm font-semibold text-[var(--ink-primary)]">Stribe</span>
            </div>
            <p className="mt-3 max-w-[44ch] text-xs leading-relaxed text-[var(--ink-secondary)]">
              {t(
                '开源自托管 Rust 内部 App 分发平台，覆盖 Android (.apk)、iOS (.ipa) 与 HarmonyOS NEXT (.hap)。基于 Apache License 2.0 协议开放源代码。',
                'Open-source self-hosted Rust internal App Distribution Platform for Android (.apk), iOS (.ipa), and HarmonyOS NEXT (.hap). Licensed under Apache License 2.0.',
              )}
            </p>
            <p className="mt-3 font-mono text-[11px] text-[var(--ink-muted)]">
              Copyright 2026 Coinine · Apache-2.0
            </p>
          </div>

          {/* Docs Shortcuts */}
          <div className="md:col-span-4">
            <div className="text-xs font-semibold text-[var(--ink-primary)]">
              {t('技术文档', 'Documentation')}
            </div>
            <ul className="mt-3 grid grid-cols-1 gap-1.5 p-0 text-xs list-none sm:grid-cols-2">
              {DOC_PAGES.map((doc) => (
                <li key={doc.slug}>
                  <a
                    href={routeHref({ page: 'docs', slug: doc.slug })}
                    onClick={(e) => handleLink(e, { page: 'docs', slug: doc.slug })}
                    className="text-[var(--ink-secondary)] no-underline hover:text-[var(--cobalt)] hover:underline"
                  >
                    {t(doc.navLabelZh, doc.navLabelEn)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Repositories & Three-State Theme Preference */}
          <div className="space-y-5 md:col-span-3">
            <div>
              <div className="text-xs font-semibold text-[var(--ink-primary)]">
                {t('代码仓库', 'Repositories')}
              </div>
              <ul className="mt-3 space-y-1.5 p-0 text-xs list-none">
                <li>
                  <a
                    href="https://github.com/coinine/stribe"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[var(--cobalt)] no-underline hover:underline"
                  >
                    github.com/coinine/stribe
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/coinine/stribe-web"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[var(--cobalt)] no-underline hover:underline"
                  >
                    github.com/coinine/stribe-web
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--ink-primary)]">
                {t('外观主题', 'Appearance')}
              </div>
              <div
                className="mt-2 flex flex-wrap gap-1.5"
                role="radiogroup"
                aria-label={t('选择外观主题模式', 'Select appearance theme')}
              >
                {themeOptions.map((opt) => {
                  const selected = themePref === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onThemeChange(opt.value)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                        selected
                          ? 'border-[var(--cobalt-border)] bg-[var(--cobalt-tint)] text-[var(--cobalt)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

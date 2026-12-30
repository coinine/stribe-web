import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n';
import { routeHref, type AppRoute } from '../lib/router';
import {
  computeTwoStateToggleNext,
  type ResolvedTheme,
  type ThemePreference,
} from '../lib/theme';
import { GitHubGlyph, StribeMark } from './Icons';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (next: AppRoute) => void;
  themePref: ThemePreference;
  systemTheme: ResolvedTheme;
  onThemeChange: (next: ThemePreference) => void;
}

export function Navbar({
  route,
  onNavigate,
  themePref,
  systemTheme,
  onThemeChange,
}: NavbarProps) {
  const { isZh, toggleLocale, t } = useI18n();
  const menuId = useId();
  const headerRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);
  const [isWide, setIsWide] = useState(true);
  const [popoverOpen, setPopoverOpen] = useState(false);

  // Measure whether the full inline row fits; toggle `is-wide` and sync `popover` attribute
  useEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let lastWidth = 0;

    const measure = () => {
      const wasOpen = menu.matches(':popover-open');
      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      menu.removeAttribute('popover');

      const fits = inner.scrollWidth <= inner.clientWidth + 1;

      if (fits) {
        header.classList.add('is-wide');
        menu.removeAttribute('popover');
        setIsWide(true);
        setPopoverOpen(false);
      } else {
        header.classList.remove('is-wide');
        menu.setAttribute('popover', 'auto');
        setIsWide(false);
        if (wasOpen && typeof menu.showPopover === 'function') {
          try {
            menu.showPopover();
          } catch {
            // ignore if already open
          }
        }
      }

      lastWidth = header.clientWidth;
      requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    const handleToggle = (ev: Event) => {
      const te = ev as ToggleEvent;
      setPopoverOpen(te.newState === 'open');
    };
    menu.addEventListener('toggle', handleToggle);

    measure();

    const ro = new ResizeObserver(() => {
      const currentWidth = header.clientWidth;
      if (header.classList.contains('is-wide') || currentWidth > lastWidth) {
        measure();
      } else {
        lastWidth = currentWidth;
      }
    });
    ro.observe(header);
    ro.observe(menu);

    return () => {
      ro.disconnect();
      menu.removeEventListener('toggle', handleToggle);
    };
  }, [isZh]);

  const closeMenuIfPopover = () => {
    const menu = menuRef.current;
    if (!menu || isWide) return;
    if (menu.matches(':popover-open') && typeof menu.hidePopover === 'function') {
      try {
        menu.hidePopover();
      } catch {
        // ignore
      }
    }
  };

  const navItems: Array<{ label: string; target: AppRoute; active: boolean }> = [
    {
      label: t('首页', 'Home'),
      target: { page: 'home' },
      active: route.page === 'home' && !route.anchor,
    },
    {
      label: t('文档', 'Docs'),
      target: { page: 'docs', slug: 'quickstart' },
      active: route.page === 'docs',
    },
    {
      label: t('架构', 'Architecture'),
      target: { page: 'home', anchor: 'architecture' },
      active: route.page === 'home' && route.anchor === 'architecture',
    },
    {
      label: 'AI & MCP',
      target: { page: 'home', anchor: 'ai-mcp' },
      active: route.page === 'home' && route.anchor === 'ai-mcp',
    },
  ];

  const handleLinkClick = (ev: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    ev.preventDefault();
    closeMenuIfPopover();
    onNavigate(target);
  };

  return (
    <header ref={headerRef} className="site-header is-wide">
      <div ref={innerRef} className="header-inner">
        <a
          href={routeHref({ page: 'home' })}
          onClick={(e) => handleLinkClick(e, { page: 'home' })}
          className="inline-flex items-center gap-2.5 text-[var(--ink-primary)] no-underline"
        >
          <StribeMark className="h-7 w-7 shrink-0" />
          <span className="text-[1.0625rem] font-semibold tracking-[-0.02em]">Stribe</span>
          <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-secondary)] tabular-nums">
            v0.1
          </span>
        </a>

        <nav className="site-nav" aria-label={t('主导航', 'Primary navigation')}>
          <ul ref={menuRef} id={menuId} className="site-menu">
            {navItems.map((item) => (
              <li key={item.label}>
                <a
                  href={routeHref(item.target)}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={(e) => handleLinkClick(e, item.target)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5 pl-2">
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex h-8 cursor-pointer items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 font-mono text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              aria-label={t('切换为英文', 'Switch language to Simplified Chinese')}
            >
              {isZh ? 'EN' : '中文'}
            </button>

            <button
              type="button"
              onClick={() => onThemeChange(computeTwoStateToggleNext(themePref, systemTheme))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <span className="theme-toggle-to-dark items-center justify-center">
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">{t('切换到深色主题', 'Switch to dark theme')}</span>
              </span>
              <span className="theme-toggle-to-light items-center justify-center">
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">{t('切换到浅色主题', 'Switch to light theme')}</span>
              </span>
            </button>

            <a
              href="https://github.com/coinine/stribe"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--ink-primary)] no-underline transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
              aria-label="Stribe on GitHub"
            >
              <GitHubGlyph className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <button
              type="button"
              className="menu-button"
              aria-controls={menuId}
              aria-expanded={popoverOpen}
              {...({
                popovertarget: menuId,
                popovertargetaction: 'toggle',
              } as Record<string, string>)}
            >
              {popoverOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{t('菜单', 'Menu')}</span>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

import { useEffect, useId, useRef, type ReactNode } from 'react';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  content: ReactNode;
}

interface TabsProps<T extends string> {
  ariaLabel: string;
  items: TabItem<T>[];
  activeId: T;
  onChange: (next: T) => void;
  className?: string;
}

/**
 * Accessible Tabs component following modern-web-guidance `tabs`:
 * - `focusgroup="tablist nomemory"` + `focusgroupstart` on selected tab
 * - `aria-selected` with 2px solid border underline (never color-alone)
 * - `role="tabpanel"` + `hidden="until-found"` + `beforematch` listener
 * - Horizontal scroll with CSS scroll-driven edge fade masks + IntersectionObserver fallback
 */
export function Tabs<T extends string>({
  ariaLabel,
  items,
  activeId,
  onChange,
  className = '',
}: TabsProps<T>) {
  const baseId = useId();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Map<T, HTMLButtonElement | null>>(new Map());
  const panelRefs = useRef<Map<T, HTMLDivElement | null>>(new Map());

  // Fallback for browsers without scroll-driven animations on horizontal tab overflow
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    if (typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline', 'scroll()')) {
      return;
    }
    const first = scroller.firstElementChild;
    const last = scroller.lastElementChild;
    if (!first || !last) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          scroller.classList.toggle(
            target === first ? 'more-start' : 'more-end',
            intersectionRatio < 1,
          );
        }
      },
      { root: scroller, threshold: 1, rootMargin: '1px' },
    );

    observer.observe(first);
    observer.observe(last);
    return () => observer.disconnect();
  }, [items.length]);

  // Keep `hidden="until-found"` synced when browser Find-in-Page opens a hidden panel
  useEffect(() => {
    const cleanups: Array<() => void> = [];
    for (const item of items) {
      const panel = panelRefs.current.get(item.id);
      if (!panel) continue;
      if (item.id === activeId) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', 'until-found');
      }
      const handleBeforeMatch = () => onChange(item.id);
      panel.addEventListener('beforematch', handleBeforeMatch);
      cleanups.push(() => panel.removeEventListener('beforematch', handleBeforeMatch));
    }
    return () => cleanups.forEach((fn) => fn());
  }, [activeId, items, onChange]);

  const handleSelect = (id: T) => {
    onChange(id);
    const btn = tabRefs.current.get(id);
    btn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  return (
    <div className={className}>
      <div
        ref={scrollerRef}
        className="stribe-tablist-scroller"
        aria-label={ariaLabel}
        {...({ focusgroup: 'tablist nomemory' } as Record<string, string>)}
        role="tablist"
      >
        {items.map((item) => {
          const isSelected = item.id === activeId;
          const tabDomId = `${baseId}-tab-${item.id}`;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current.set(item.id, el);
              }}
              id={tabDomId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              className="stribe-tab"
              {...(isSelected ? ({ focusgroupstart: '' } as Record<string, string>) : {})}
              onClick={() => handleSelect(item.id)}
              onKeyDown={(e) => {
                const idx = items.findIndex((i) => i.id === item.id);
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  const next = items[(idx + 1) % items.length];
                  handleSelect(next.id);
                  tabRefs.current.get(next.id)?.focus();
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  const prev = items[(idx - 1 + items.length) % items.length];
                  handleSelect(prev.id);
                  tabRefs.current.get(prev.id)?.focus();
                } else if (e.key === 'Home') {
                  e.preventDefault();
                  handleSelect(items[0].id);
                  tabRefs.current.get(items[0].id)?.focus();
                } else if (e.key === 'End') {
                  e.preventDefault();
                  const last = items[items.length - 1];
                  handleSelect(last.id);
                  tabRefs.current.get(last.id)?.focus();
                }
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="stribe-tabpanels">
        {items.map((item) => {
          const isSelected = item.id === activeId;
          const tabDomId = `${baseId}-tab-${item.id}`;
          return (
            <div
              key={item.id}
              ref={(el) => {
                panelRefs.current.set(item.id, el);
              }}
              role="tabpanel"
              aria-labelledby={tabDomId}
              className="stribe-tabpanel"
              hidden={!isSelected}
            >
              <div>{item.content}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

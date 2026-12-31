import { AlertCircle, ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { DOC_PAGES, getDocHeadings, getDocPage, type DocBlock } from '../data/docsContent';
import { useI18n } from '../lib/i18n';
import { routeHref, type AppRoute, type DocSlug } from '../lib/router';
import { CodeBlock } from './CodeBlock';
import { ResponsiveTable } from './ResponsiveTable';

interface DocsPageProps {
  slug: DocSlug;
  onNavigate: (next: AppRoute) => void;
}

export function DocsPage({ slug, onNavigate }: DocsPageProps) {
  const { t } = useI18n();
  const page = getDocPage(slug);
  const headings = getDocHeadings(page);
  const currentIdx = DOC_PAGES.findIndex((p) => p.slug === page.slug);
  const prevPage = currentIdx > 0 ? DOC_PAGES[currentIdx - 1] : null;
  const nextPage = currentIdx < DOC_PAGES.length - 1 ? DOC_PAGES[currentIdx + 1] : null;

  const handleNavClick = (ev: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    ev.preventDefault();
    onNavigate(target);
  };

  const renderBlock = (block: DocBlock, idx: number) => {
    switch (block.type) {
      case 'h2':
        return (
          <h2
            key={idx}
            id={block.id}
            className="mt-10 mb-3 border-b border-[var(--border-subtle)] pb-2 text-xl font-bold tracking-[-0.02em] text-[var(--ink-primary)]"
          >
            {t(block.zh, block.en)}
          </h2>
        );
      case 'h3':
        return (
          <h3 key={idx} className="mt-6 mb-2 text-base font-semibold text-[var(--ink-primary)]">
            {t(block.zh, block.en)}
          </h3>
        );
      case 'p':
        return (
          <p
            key={idx}
            className="my-3 max-w-[72ch] text-[15px] leading-[1.72] text-[var(--ink-secondary)]"
          >
            {t(block.zh, block.en)}
          </p>
        );
      case 'list':
        return (
          <ul
            key={idx}
            className="my-3 max-w-[72ch] space-y-2 pl-5 text-[15px] leading-[1.7] text-[var(--ink-secondary)]"
          >
            {block.items.map((item, i) => (
              <li key={i}>{t(item.zh, item.en)}</li>
            ))}
          </ul>
        );
      case 'code':
        return (
          <div key={idx} className="my-5">
            <CodeBlock label={block.label} code={block.code} />
          </div>
        );
      case 'note':
        return (
          <aside
            key={idx}
            className={`my-5 max-w-[72ch] rounded-lg border p-4 text-sm leading-relaxed ${
              block.tone === 'warning'
                ? 'border-[var(--brand-border)] bg-[var(--brand-tint)]'
                : 'border-[var(--accent-border)] bg-[var(--accent-tint)]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {block.tone === 'warning' ? (
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-text)]"
                  aria-hidden="true"
                />
              ) : (
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
              )}
              <div>
                <p className="m-0 font-semibold text-[var(--ink-primary)]">
                  {t(block.titleZh, block.titleEn)}
                </p>
                <p className="m-0 mt-1 text-[var(--ink-secondary)]">{t(block.zh, block.en)}</p>
              </div>
            </div>
          </aside>
        );
      case 'table':
        return (
          <div key={idx} className="my-5">
            <ResponsiveTable
              caption={t(block.captionZh, block.captionEn)}
              headers={block.headers.map((h) => t(h.zh, h.en))}
              rows={block.rows.map((row) =>
                row.map((cell) => ({
                  content: t(cell.zh, cell.en),
                  mono: cell.mono,
                })),
              )}
            />
          </div>
        );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:py-10">
      {/* Mobile chapter switcher */}
      <div className="mb-6 lg:hidden">
        <label
          htmlFor="mobile-doc-select"
          className="mb-1.5 block text-xs font-semibold text-[var(--ink-muted)]"
        >
          {t('文档章节', 'Documentation Chapter')}
        </label>
        <select
          id="mobile-doc-select"
          value={page.slug}
          onChange={(e) => onNavigate({ page: 'docs', slug: e.target.value as DocSlug })}
          className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-medium text-[var(--ink-primary)]"
        >
          {DOC_PAGES.map((doc) => (
            <option key={doc.slug} value={doc.slug}>
              {t(doc.navLabelZh, doc.navLabelEn)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-10 lg:grid-cols-[15.5rem_minmax(0,1fr)] xl:grid-cols-[15.5rem_minmax(0,1fr)_13rem]">
        {/* Left persistent docs rail */}
        <aside
          className="hidden lg:block"
          aria-label={t('文档目录', 'Documentation chapters')}
        >
          <div className="sticky top-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="px-2.5 pb-2 text-xs font-semibold text-[var(--ink-muted)]">
              {t('Stribe 技术文档', 'Stribe Documentation')}
            </div>
            <ul className="m-0 space-y-1 p-0 list-none">
              {DOC_PAGES.map((doc) => {
                const active = doc.slug === page.slug;
                return (
                  <li key={doc.slug}>
                    <a
                      href={routeHref({ page: 'docs', slug: doc.slug })}
                      aria-current={active ? 'page' : undefined}
                      onClick={(e) => handleNavClick(e, { page: 'docs', slug: doc.slug })}
                      className={`block rounded-md px-2.5 py-2 text-sm no-underline transition-colors ${
                        active
                          ? 'bg-[var(--brand-tint)] font-semibold text-[var(--brand-text)]'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {t(doc.navLabelZh, doc.navLabelEn)}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Main reading column */}
        <article className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
          <header className="border-b border-[var(--border-subtle)] pb-6">
            <h1 className="m-0 text-2xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-3xl">
              {t(page.titleZh, page.titleEn)}
            </h1>
            <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              {t(page.summaryZh, page.summaryEn)}
            </p>
          </header>

          <div>{page.blocks.map(renderBlock)}</div>

          {/* Prev / Next Chapter Footer */}
          <nav
            aria-label={t('上下章导航', 'Chapter pagination')}
            className="mt-12 grid gap-3 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-2"
          >
            {prevPage ? (
              <a
                href={routeHref({ page: 'docs', slug: prevPage.slug })}
                onClick={(e) => handleNavClick(e, { page: 'docs', slug: prevPage.slug })}
                className="flex flex-col rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 no-underline transition-colors hover:border-[var(--border-strong)]"
              >
                <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('上一章', 'Previous')}
                </span>
                <span className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                  {t(prevPage.navLabelZh, prevPage.navLabelEn)}
                </span>
              </a>
            ) : (
              <div />
            )}

            {nextPage && (
              <a
                href={routeHref({ page: 'docs', slug: nextPage.slug })}
                onClick={(e) => handleNavClick(e, { page: 'docs', slug: nextPage.slug })}
                className="flex flex-col items-end rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-right no-underline transition-colors hover:border-[var(--border-strong)]"
              >
                <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                  {t('下一章', 'Next')}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                  {t(nextPage.navLabelZh, nextPage.navLabelEn)}
                </span>
              </a>
            )}
          </nav>
        </article>

        {/* Right sticky On-this-page outline */}
        <aside className="hidden xl:block" aria-label={t('本页目录', 'On this page')}>
          <div className="sticky top-20">
            <div className="text-xs font-semibold text-[var(--ink-muted)]">
              {t('本页内容', 'On this page')}
            </div>
            <ul className="mt-3 space-y-2 border-l border-[var(--border-subtle)] pl-3 list-none">
              {headings.map((h) => (
                <li key={h.id}>
                  <a
                    href={routeHref({ page: 'docs', slug: page.slug, anchor: h.id })}
                    onClick={(e) =>
                      handleNavClick(e, { page: 'docs', slug: page.slug, anchor: h.id })
                    }
                    className="block text-xs leading-snug text-[var(--ink-secondary)] no-underline hover:text-[var(--accent)]"
                  >
                    {t(h.zh, h.en)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

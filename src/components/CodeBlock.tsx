import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../lib/i18n';

interface CodeBlockProps {
  code: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function CodeBlock({ code, label, compact = false, className = '' }: CodeBlockProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy via temporary textarea
      const area = document.createElement('textarea');
      area.value = code;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2">
        <span className="truncate font-mono text-xs font-medium text-[var(--ink-secondary)]">
          {label ?? 'snippet'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          aria-live="polite"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--status-ok)]" aria-hidden="true" />
              <span className="text-[var(--status-ok)]">{t('已复制', 'Copied')}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('复制', 'Copy')}</span>
            </>
          )}
        </button>
      </div>
      <pre
        className={`custom-scroll m-0 overflow-x-auto font-mono text-[13px] leading-relaxed text-[var(--ink-primary)] ${
          compact ? 'px-3.5 py-3' : 'p-4'
        }`}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

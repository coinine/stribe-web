import { Check, Copy, Download, ExternalLink, ShieldCheck, Terminal } from 'lucide-react';
import { useState } from 'react';
import {
  INSPECTOR_DOWNLOAD_BUILDS,
  SAMPLE_HARMONY_MANIFEST_JSON5,
  SAMPLE_IOS_MANIFEST_PLIST,
  SAMPLE_MCP_REQUEST,
  SAMPLE_MCP_RESPONSE,
} from '../data/siteContent';
import { useI18n } from '../lib/i18n';
import { CodeBlock } from './CodeBlock';
import { AndroidGlyph, AppleGlyph, HarmonyGlyph, SpecimenQrSvg } from './Icons';
import { Tabs, type TabItem } from './Tabs';

type InspectorTab = 'download' | 'ios-plist' | 'harmony-json5' | 'mcp';
type McpSampleId = 'get_install_links' | 'list_apps' | 'create_short_link';

const MCP_SAMPLES: Record<McpSampleId, { req: string; res: string }> = {
  get_install_links: {
    req: SAMPLE_MCP_REQUEST,
    res: SAMPLE_MCP_RESPONSE,
  },
  list_apps: {
    req: `POST /mcp HTTP/1.1
Authorization: Bearer stb_live_...
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": 12,
  "method": "tools/call",
  "params": { "name": "list_apps", "arguments": {} }
}`,
    res: `{
  "jsonrpc": "2.0",
  "id": 12,
  "result": {
    "content": [{
      "type": "text",
      "text": "{\\"apps\\":[{\\"slug\\":\\"acme\\",\\"primary_short_code\\":\\"acme\\",\\"latest\\":[\\"android:2.4.1\\",\\"ios:2.4.1\\",\\"harmony:2.4.1\\"]}]}"
    }]
  }
}`,
  },
  create_short_link: {
    req: `POST /mcp HTTP/1.1
Authorization: Bearer stb_live_...
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": 19,
  "method": "tools/call",
  "params": {
    "name": "create_short_link",
    "arguments": { "app_slug": "acme", "code": "acme-hm", "target_type": "channel", "channel_slug": "beta", "platform_filter": "harmony" }
  }
}`,
    res: `{
  "jsonrpc": "2.0",
  "id": 19,
  "result": {
    "content": [{
      "type": "text",
      "text": "{\\"url\\":\\"https://apps.example.com/s/acme-hm\\",\\"platform_filter\\":\\"harmony\\",\\"is_active\\":true}"
    }]
  }
}`,
  },
};

export function HeroInspector() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<InspectorTab>('download');
  const [selectedPlatform, setSelectedPlatform] = useState<'android' | 'ios' | 'harmony'>('ios');
  const [mcpSample, setMcpSample] = useState<McpSampleId>('get_install_links');
  const [copiedUri, setCopiedUri] = useState(false);

  const currentBuild =
    INSPECTOR_DOWNLOAD_BUILDS.find((b) => b.id === selectedPlatform) ?? INSPECTOR_DOWNLOAD_BUILDS[0];

  const handleCopyScheme = async () => {
    try {
      await navigator.clipboard.writeText(currentBuild.installScheme);
    } catch {
      // ignore clipboard restriction
    }
    setCopiedUri(true);
    window.setTimeout(() => setCopiedUri(false), 1600);
  };

  const renderPlatformIcon = (id: 'android' | 'ios' | 'harmony') => {
    if (id === 'android') return <AndroidGlyph className="h-3.5 w-3.5" />;
    if (id === 'ios') return <AppleGlyph className="h-3.5 w-3.5" />;
    return <HarmonyGlyph className="h-3.5 w-3.5" />;
  };

  const tabItems: TabItem<InspectorTab>[] = [
    {
      id: 'download',
      label: t('下载页 /s/acme', 'Download /s/acme'),
      content: (
        <div className="inspector-frame p-4 sm:p-5">
          {/* App Header + Platform Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--brand-tint)] font-mono text-sm font-bold text-[var(--brand-text)]">
                AW
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    Acme Workspace
                  </span>
                  <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
                    beta
                  </span>
                </div>
                <p className="m-0 font-mono text-xs text-[var(--ink-muted)]">
                  https://apps.example.com/s/acme
                </p>
              </div>
            </div>

            <div
              className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
              role="group"
              aria-label={t('选择目标平台', 'Select target platform')}
            >
              {INSPECTOR_DOWNLOAD_BUILDS.map((b) => {
                const active = b.id === selectedPlatform;
                return (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedPlatform(b.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {renderPlatformIcon(b.id)}
                    <span>{b.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Download Specimen + QR */}
          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_7.5rem]">
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono text-lg font-semibold text-[var(--ink-primary)] tabular-nums">
                  v{currentBuild.versionName}
                </span>
                <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                  Build {currentBuild.versionCode}
                </span>
                <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                  {currentBuild.fileSize}
                </span>
                <span className="rounded border border-[var(--status-ok-border)] bg-[var(--status-ok-tint)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--status-ok)]">
                  {currentBuild.ext}
                </span>
              </div>

              <p className="m-0 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {t(currentBuild.secondaryDetail.zh, currentBuild.secondaryDetail.en)}
              </p>

              <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs">
                {currentBuild.metaRows.map((row) => (
                  <div key={row.label.en} className="min-w-0">
                    <dt className="text-[11px] font-medium text-[var(--ink-muted)]">
                      {t(row.label.zh, row.label.en)}
                    </dt>
                    <dd className="m-0 truncate font-mono text-xs text-[var(--ink-primary)] tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-row items-center gap-3 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5 sm:flex-col sm:justify-center sm:text-center">
              <SpecimenQrSvg
                className="h-20 w-20 shrink-0 rounded border border-[var(--border-subtle)] sm:h-24 sm:w-24"
                label={t('示例二维码 /s/acme', 'Specimen QR code for /s/acme')}
              />
              <span className="text-[11px] leading-tight text-[var(--ink-muted)]">
                {t('客户端本地 SVG 二维码，零外链依赖', 'Client-side SVG QR, zero external CDN')}
              </span>
            </div>
          </div>

          {/* Exact Install URI Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-code)] px-3 py-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Download className="h-3.5 w-3.5 shrink-0 text-[var(--brand-text)]" aria-hidden="true" />
              <code className="truncate font-mono text-xs text-[var(--ink-primary)]">
                {currentBuild.installScheme}
              </code>
            </div>
            <button
              type="button"
              onClick={handleCopyScheme}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              {copiedUri ? (
                <>
                  <Check className="h-3 w-3 text-[var(--status-ok)]" aria-hidden="true" />
                  <span className="text-[var(--status-ok)]">{t('已复制', 'Copied')}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>{t(currentBuild.installLabel.zh, currentBuild.installLabel.en)}</span>
                </>
              )}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: 'ios-plist',
      label: 'iOS manifest.plist',
      icon: <AppleGlyph className="h-3.5 w-3.5" />,
      content: (
        <div className="inspector-frame p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--cobalt)]" aria-hidden="true" />
              GET /ota/ios/:release_id/manifest.plist
            </span>
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              application/xml; charset=utf-8
            </span>
          </div>
          <CodeBlock
            code={SAMPLE_IOS_MANIFEST_PLIST}
            label="stribe-core::manifest::render_ios_manifest_plist"
            compact
          />
        </div>
      ),
    },
    {
      id: 'harmony-json5',
      label: 'HarmonyOS manifest.json5',
      icon: <HarmonyGlyph className="h-3.5 w-3.5" />,
      content: (
        <div className="inspector-frame p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <ExternalLink className="h-3.5 w-3.5 text-[var(--cobalt)]" aria-hidden="true" />
              GET /ota/harmony/:release_id/manifest.json5
            </span>
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              same-origin proxy enforced
            </span>
          </div>
          <CodeBlock
            code={SAMPLE_HARMONY_MANIFEST_JSON5}
            label="stribe-core::manifest::render_harmony_manifest_json5"
            compact
          />
        </div>
      ),
    },
    {
      id: 'mcp',
      label: 'MCP /mcp',
      icon: <Terminal className="h-3.5 w-3.5" />,
      content: (
        <div className="inspector-frame space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
            <div
              className="inline-flex flex-wrap gap-1"
              role="group"
              aria-label={t('选择 MCP 工具调用示例', 'Select MCP tool call example')}
            >
              {(['get_install_links', 'list_apps', 'create_short_link'] as const).map((tool) => {
                const active = tool === mcpSample;
                return (
                  <button
                    key={tool}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMcpSample(tool)}
                    className={`cursor-pointer rounded border px-2 py-0.5 font-mono text-[11px] transition-colors ${
                      active
                        ? 'border-[var(--cobalt-border)] bg-[var(--cobalt-tint)] text-[var(--cobalt)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {tool}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              JSON-RPC 2.0 (2025-03-26)
            </span>
          </div>
          <CodeBlock code={MCP_SAMPLES[mcpSample].req} label={`Request: tools/call -> ${mcpSample}`} compact />
          <CodeBlock code={MCP_SAMPLES[mcpSample].res} label="Response: 200 OK" compact />
        </div>
      ),
    },
  ];

  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]"
      style={{ boxShadow: 'var(--shadow-panel)' }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full bg-[var(--brand-mark)]"
            aria-hidden="true"
          />
          <span className="font-mono text-xs font-medium text-[var(--ink-primary)]">
            {t('实时协议与分发输出检视器', 'Live Distribution & Protocol Output Inspector')}
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--ink-muted)]">
          {t('真实输出格式示例', 'Exact wire specimen')}
        </span>
      </div>

      <Tabs
        ariaLabel={t('Stribe 协议输出切换', 'Stribe wire output switcher')}
        items={tabItems}
        activeId={activeTab}
        onChange={setActiveTab}
      />
    </div>
  );
}

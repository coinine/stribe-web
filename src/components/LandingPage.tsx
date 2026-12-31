import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Database,
  HardDrive,
  KeyRound,
  Layers,
  Server,
  Terminal,
} from 'lucide-react';
import { useState } from 'react';
import {
  CI_UPLOAD_CURL_SNIPPET,
  LLMS_TXT_PREVIEW,
  MCP_CLIENT_CONFIG_JSON,
  MCP_TOOLS_LIST,
  SAMPLE_HARMONY_MANIFEST_JSON5,
  SAMPLE_IOS_MANIFEST_PLIST,
  STORAGE_PROVIDERS,
  WORKSPACE_CRATES,
} from '../data/siteContent';
import { useI18n } from '../lib/i18n';
import { routeHref, type AppRoute } from '../lib/router';
import { CodeBlock } from './CodeBlock';
import { HeroInspector } from './HeroInspector';
import { AndroidGlyph, AppleGlyph, GitHubGlyph, HarmonyGlyph } from './Icons';
import { ResponsiveTable } from './ResponsiveTable';
import { Tabs, type TabItem } from './Tabs';

interface LandingPageProps {
  onNavigate: (next: AppRoute) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const { t } = useI18n();
  const [copiedQuickCmd, setCopiedQuickCmd] = useState(false);
  const [platformTab, setPlatformTab] = useState<'android' | 'ios' | 'harmony'>('android');
  const [storageTab, setStorageTab] = useState<'oss' | 'cos' | 'minio' | 'r2' | 's3'>('oss');
  const [aiTab, setAiTab] = useState<'mcp-config' | 'llms' | 'tools'>('mcp-config');

  const quickCommand = 'docker compose up -d';

  const handleCopyQuickCommand = async () => {
    try {
      await navigator.clipboard.writeText(quickCommand);
    } catch {
      // ignore clipboard restriction
    }
    setCopiedQuickCmd(true);
    window.setTimeout(() => setCopiedQuickCmd(false), 1600);
  };

  const handleDocLink = (ev: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    ev.preventDefault();
    onNavigate(target);
  };

  const selectedProvider =
    STORAGE_PROVIDERS.find((p) => p.id === storageTab) ?? STORAGE_PROVIDERS[0];

  const platformTabs: TabItem<'android' | 'ios' | 'harmony'>[] = [
    {
      id: 'android',
      label: 'Android (.apk)',
      icon: <AndroidGlyph className="h-4 w-4" />,
      content: (
        <div className="grid gap-6 pt-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h3 className="m-0 text-lg font-semibold text-[var(--ink-primary)]">
              {t('纯 Rust 二进制 AXML 解析与流式直传', 'Pure-Rust Binary AXML Parsing & Direct Delivery')}
            </h3>
            <p className="m-0 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {t(
                '不依赖 aapt、Java 或 Python。stribe-parser 直接在磁盘上打开 APK ZIP 索引，解码二进制 AndroidManifest.xml（支持 UTF-8 与 UTF-16LE 字符串池与资源映射），提取 package、versionCode、versionName、minSdkVersion、targetSdkVersion 与应用图标。',
                'No aapt, JVM, or Python runtime required. stribe-parser opens the APK ZIP index directly from disk, decodes binary AndroidManifest.xml (UTF-8 & UTF-16LE string pools + resource maps), and extracts launcher PNG/WebP icons.',
              )}
            </p>
            <dl className="m-0 divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm">
              <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[var(--ink-muted)]">{t('提取字段', 'Extracted Fields')}</dt>
                <dd className="m-0 font-mono text-xs text-[var(--ink-primary)]">
                  package, versionName, versionCode, minSdk, targetSdk, lib/&lt;abi&gt;/
                </dd>
              </div>
              <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[var(--ink-muted)]">{t('下载交付', 'Delivery Mode')}</dt>
                <dd className="m-0 text-[var(--ink-secondary)]">
                  {t('支持同源代理流或 S3 SigV4 302 预签名下载，自动附带正确 MIME 类型', 'Proxy stream or S3 SigV4 302 presigned redirect with Android APK MIME header')}
                </dd>
              </div>
              <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[var(--ink-muted)]">{t('内置浏览器引导', 'In-App WebView')}</dt>
                <dd className="m-0 text-[var(--ink-secondary)]">
                  {t('自动识别微信、钉钉、飞书与 QQ WebView，提示跳转系统浏览器完成安装', 'Detects WeChat, DingTalk, Feishu, and QQ WebViews and prompts opening in system browser')}
                </dd>
              </div>
            </dl>
          </div>
          <div className="lg:col-span-6">
            <CodeBlock
              label={t('解析输出示例 (ParsedPackage JSON)', 'ParsedPackage Output (JSON)')}
              code={`{
  "platform": "android",
  "app_name": "Acme Workspace",
  "bundle_id": "com.acme.workspace",
  "version_name": "2.4.1",
  "version_code": "20401",
  "min_os_version": "API 26",
  "metadata": {
    "target_sdk": 35,
    "abis": ["arm64-v8a", "armeabi-v7a"]
  }
}`}
            />
          </div>
        </div>
      ),
    },
    {
      id: 'ios',
      label: 'iOS (.ipa)',
      icon: <AppleGlyph className="h-4 w-4" />,
      content: (
        <div className="grid gap-6 pt-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h3 className="m-0 text-lg font-semibold text-[var(--ink-primary)]">
              {t('描述文件解析、CgBI 图标还原与 itms-services:// OTA', 'Mobileprovision Inspection, CgBI Un-crushing & OTA')}
            </h3>
            <p className="m-0 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {t(
                '解析 Payload/*.app/Info.plist 与 embedded.mobileprovision（从 CMS 签名块中切片提取 XML plist），准确识别 Enterprise、Ad-Hoc、Development 或 App Store 签名、团队名称、过期时间与已授权设备列表，并将 Apple 私有 CgBI PNG 自动还原为标准 RGBA PNG。',
                'Parses Payload/*.app/Info.plist and extracts XML plist data from embedded.mobileprovision CMS envelopes to classify Enterprise, Ad-Hoc, Development, or App Store builds, while converting Apple CgBI crushed PNGs to standard RGBA PNG.',
              )}
            </p>
            <dl className="m-0 divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm">
              <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[var(--ink-muted)]">{t('OTA 清单端点', 'Manifest Route')}</dt>
                <dd className="m-0 font-mono text-xs text-[var(--ink-primary)]">
                  GET /ota/ios/:release_id/manifest.plist
                </dd>
              </div>
              <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[var(--ink-muted)]">{t('安装协议', 'Install Scheme')}</dt>
                <dd className="m-0 font-mono text-xs text-[var(--ink-primary)]">
                  itms-services://?action=download-manifest&amp;url=...
                </dd>
              </div>
              <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[var(--ink-muted)]">{t('图标兼容', 'Icon Fidelity')}</dt>
                <dd className="m-0 text-[var(--ink-secondary)]">
                  {t('剔除 CgBI 块、逆预乘 Alpha、BGRA 转 RGBA 并重算 CRC32，所有浏览器正常展示', 'Strips CgBI, un-premultiplies alpha, swaps BGRA->RGBA, and recomputes CRC32')}
                </dd>
              </div>
            </dl>
          </div>
          <div className="lg:col-span-6">
            <CodeBlock label="GET /ota/ios/:release_id/manifest.plist" code={SAMPLE_IOS_MANIFEST_PLIST} />
          </div>
        </div>
      ),
    },
    {
      id: 'harmony',
      label: 'HarmonyOS NEXT (.hap)',
      icon: <HarmonyGlyph className="h-4 w-4" />,
      content: (
        <div className="grid gap-6 pt-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h3 className="m-0 text-lg font-semibold text-[var(--ink-primary)]">
              {t('原生 HarmonyOS NEXT 企业 OTA（manifest.json5）', 'First-Class HarmonyOS NEXT Enterprise OTA')}
            </h3>
            <p className="m-0 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {t(
                '直接解析 .hap 与嵌套 .app 内的 module.json / module.json5 及 pack.info，自动生成包含 deployDomain、deviceTypes 与精确 SHA-256 packageHash 的企业级 manifest.json5，并通过同源代理流确保鸿蒙系统校验无跨域中断。',
                'Parses module.json / module.json5 and pack.info from .hap and nested .app packages, emitting spec-compliant manifest.json5 with deployDomain, deviceTypes, and exact SHA-256 packageHash over automatic same-origin proxy.',
              )}
            </p>
            <dl className="m-0 divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm">
              <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[var(--ink-muted)]">{t('OTA 清单端点', 'Manifest Route')}</dt>
                <dd className="m-0 font-mono text-xs text-[var(--ink-primary)]">
                  GET /ota/harmony/:release_id/manifest.json5
                </dd>
              </div>
              <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[var(--ink-muted)]">{t('唤起协议', 'Install Scheme')}</dt>
                <dd className="m-0 font-mono text-xs text-[var(--ink-primary)]">
                  store://enterprise/manifest?url=...
                </dd>
              </div>
              <div className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5">
                <dt className="font-medium text-[var(--ink-muted)]">{t('同源代理保障', 'Same-Origin Proxy')}</dt>
                <dd className="m-0 text-[var(--ink-secondary)]">
                  {t('即使全局启用 S3 presign，HarmonyOS 清单仍自动使用同源 /dl/:id/package', 'Even with global S3 presign enabled, HarmonyOS OTA stays on same-origin /dl/:id/package')}
                </dd>
              </div>
            </dl>
          </div>
          <div className="lg:col-span-6">
            <CodeBlock label="GET /ota/harmony/:release_id/manifest.json5" code={SAMPLE_HARMONY_MANIFEST_JSON5} />
          </div>
        </div>
      ),
    },
  ];

  const aiTabs: TabItem<'mcp-config' | 'llms' | 'tools'>[] = [
    {
      id: 'mcp-config',
      label: t('Cursor / Claude / Codex 配置', 'MCP Client JSON'),
      content: (
        <div className="pt-4">
          <CodeBlock label="mcp.json — Streamable HTTP (POST /mcp)" code={MCP_CLIENT_CONFIG_JSON} />
        </div>
      ),
    },
    {
      id: 'llms',
      label: '/llms.txt',
      content: (
        <div className="pt-4">
          <CodeBlock label="GET /llms.txt" code={LLMS_TXT_PREVIEW} />
        </div>
      ),
    },
    {
      id: 'tools',
      label: t('12 个 MCP 工具', '12 MCP Tools'),
      content: (
        <div className="pt-4">
          <div className="custom-scroll max-h-72 overflow-y-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <ul className="m-0 divide-y divide-[var(--border-subtle)] p-0 list-none">
              {MCP_TOOLS_LIST.map((tool) => (
                <li
                  key={tool.name}
                  className="flex flex-wrap items-baseline justify-between gap-2 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <code className="font-mono font-semibold text-[var(--ink-primary)]">
                      {tool.name}
                    </code>
                    <p className="m-0 mt-0.5 text-[var(--ink-secondary)]">
                      {t(tool.desc.zh, tool.desc.en)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--accent)]">
                    {tool.scope}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* ====================================================================
       * 1. First Viewport: Asymmetric Architectural Split
       * ==================================================================== */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-20 lg:grid lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left editorial column */}
          <div className="lg:col-span-5">
            <h1 className="m-0 text-[2.25rem] font-bold leading-[1.12] tracking-[-0.03em] text-[var(--ink-primary)] sm:text-[2.75rem]">
              {t('内部 App 分发，回归单一二进制', 'Internal App Distribution, Refined to One Binary')}
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              {t(
                '用 Rust 构建的开源自托管分发平台。以单一二进制与 SQLite WAL 承载全部历史版本，直连阿里云 OSS、腾讯云 COS、MinIO 与 R2，支持根域名或二级目录部署，在统一入口 /d/{slug} 下原生交付 Android、iOS 与 HarmonyOS NEXT，同时为 CI/CD 与 AI Agent 提供 REST API 与 MCP 服务。',
                'An open-source, self-hosted distribution server written in Rust. One binary backed by SQLite WAL and S3-compatible object storage (Aliyun OSS, Tencent COS, MinIO, R2, AWS S3) supporting root or subpath deployments, serving Android, iOS, and HarmonyOS NEXT at /d/{slug} — with REST API v1 and native MCP built in.',
              )}
            </p>

            {/* Primary CTA row */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={routeHref({ page: 'docs', slug: 'quickstart' })}
                onClick={(e) => handleDocLink(e, { page: 'docs', slug: 'quickstart' })}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--brand-action)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-action-ink)] no-underline transition-colors hover:bg-[var(--brand-action-hover)]"
              >
                <span>{t('快速部署', 'Quickstart')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="https://github.com/coinine/stribe"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <GitHubGlyph className="h-4 w-4" />
                <span>coinine/stribe</span>
              </a>
            </div>

            {/* Copyable docker compose command bar */}
            <div className="mt-5 flex items-center justify-between gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2 font-mono text-xs sm:text-[13px]">
                <span className="select-none text-[var(--brand-text)]" aria-hidden="true">
                  $
                </span>
                <code className="truncate text-[var(--ink-primary)]">{quickCommand}</code>
              </div>
              <button
                type="button"
                onClick={handleCopyQuickCommand}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                aria-live="polite"
              >
                {copiedQuickCmd ? (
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

            {/* Factual technical specification strip (strictly real project facts) */}
            <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[var(--border-subtle)] pt-5 text-xs sm:grid-cols-4 lg:grid-cols-2">
              <div>
                <dt className="text-[var(--ink-muted)]">{t('工作区结构', 'Workspace')}</dt>
                <dd className="m-0 mt-0.5 font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                  {t('6 Rust Crates (Ed. 2024)', '6 Rust Crates (Ed. 2024)')}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">{t('元数据与对象', 'Persistence')}</dt>
                <dd className="m-0 mt-0.5 font-mono font-medium text-[var(--ink-primary)]">
                  SQLite WAL + S3 SigV4
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">{t('原生协议', 'Protocols')}</dt>
                <dd className="m-0 mt-0.5 font-mono font-medium text-[var(--ink-primary)]">
                  REST v1 · OTA · MCP
                </dd>
              </div>
              <div>
                <dt className="text-[var(--ink-muted)]">{t('开源协议', 'License')}</dt>
                <dd className="m-0 mt-0.5 font-mono font-medium text-[var(--ink-primary)]">
                  Apache-2.0 · Zero CDN
                </dd>
              </div>
            </dl>
          </div>

          {/* Right interactive specimen column */}
          <div className="mt-10 lg:col-span-7 lg:mt-0">
            <HeroInspector />
          </div>
        </div>
      </section>

      {/* ====================================================================
       * 2. Architectural Blueprint Band (6-Crate Rust Workspace)
       * ==================================================================== */}
      <section id="architecture" className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
          <div className="max-w-[68ch]">
            <h2 className="m-0 text-2xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.875rem]">
              {t('6-Crate Rust 工作区与依赖倒置边界', '6-Crate Rust Workspace & Clean DIP Boundaries')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {t(
                'Stribe 将核心领域逻辑、二进制包解析、对象存储签名、SQLite 持久化与 MCP 协议彻底解耦。所有大包上传均流式落盘至临时文件并直接按块推向对象存储，避免整包驻留内存。',
                'Stribe separates domain rules, pure-Rust binary package parsers, S3 SigV4 transport, SQLite WAL repositories, and MCP RPC handlers behind explicit traits. Large builds stream through disk temp files so RSS stays flat.',
              )}
            </p>
          </div>

          {/* Horizontal architectural data-flow strip */}
          <div
            className="mt-8 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
            aria-label={t('Stribe 流式架构流程图', 'Stribe streaming architecture pipeline')}
          >
            <ol className="m-0 grid list-none divide-y divide-[var(--border-subtle)] p-0 md:grid-cols-4 md:divide-x md:divide-y-0">
              <li className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--brand-text)]">
                    <Server className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>stribe-server</span>
                  </span>
                  <ArrowRight className="hidden h-3.5 w-3.5 text-[var(--ink-muted)] md:block" aria-hidden="true" />
                </div>
                <p className="m-0 mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {t(
                    '1. Axum Multipart 流式落盘 + SHA-256 增量摘要，内置 SPA 静态控制台与 OpenAPI 3.1。',
                    '1. Axum multipart streaming to disk with incremental SHA-256, embedded SPA, and OpenAPI 3.1.',
                  )}
                </p>
              </li>

              <li className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent)]">
                    <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>stribe-parser</span>
                  </span>
                  <ArrowRight className="hidden h-3.5 w-3.5 text-[var(--ink-muted)] md:block" aria-hidden="true" />
                </div>
                <p className="m-0 mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {t(
                    '2. CompositeParser 直读磁盘 ZIP：APK AXML、IPA plist/CgBI、HAP module.json5。',
                    '2. CompositeParser reads ZIP entries from disk: APK AXML, IPA plist/CgBI, HAP module.json5.',
                  )}
                </p>
              </li>

              <li className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[var(--status-ok)]">
                    <HardDrive className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>stribe-storage + db</span>
                  </span>
                  <ArrowRight className="hidden h-3.5 w-3.5 text-[var(--ink-muted)] md:block" aria-hidden="true" />
                </div>
                <p className="m-0 mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {t(
                    '3. ReaderStream 流式 PUT 至 OSS/COS/MinIO/R2，SQLite WAL 永久保存版本元数据。',
                    '3. ReaderStream PUT to OSS/COS/MinIO/R2 while SQLite WAL retains full release history.',
                  )}
                </p>
              </li>

              <li className="p-4">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--ink-primary)]">
                  <Database className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>stribe-core &amp; mcp</span>
                </div>
                <p className="m-0 mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {t(
                    '4. 统一 RBAC Policy 鉴权，驱动 /d/{slug} 下载页、OTA 清单渲染与 12 个 MCP 工具。',
                    '4. Shared RBAC Policy engine powering /d/{slug} download pages, OTA manifests, and 12 MCP tools.',
                  )}
                </p>
              </li>
            </ol>
          </div>

          {/* 6-Crate Responsive Specification Table */}
          <div className="mt-6">
            <ResponsiveTable
              caption={t('Stribe Rust 6-Crate 工作区职责与边界表', 'Stribe 6-crate Rust workspace architecture table')}
              headers={[
                'Crate',
                t('核心职责', 'Responsibility'),
                t('关键实现', 'Key Internals'),
                t('架构边界 (SRP / DIP)', 'Architectural Boundary'),
              ]}
              rows={WORKSPACE_CRATES.map((crate) => [
                { content: crate.name, mono: true },
                { content: t(crate.role.zh, crate.role.en) },
                { content: t(crate.internals.zh, crate.internals.en) },
                { content: t(crate.boundary.zh, crate.boundary.en) },
              ])}
            />
          </div>
        </div>
      </section>

      {/* ====================================================================
       * 3. Tri-Platform Deep Dive (Android / iOS / HarmonyOS NEXT)
       * ==================================================================== */}
      <section id="platforms" className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[68ch]">
              <h2 className="m-0 text-2xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.875rem]">
                {t('单一应用、统一入口，原生覆盖三大移动生态', 'One App, One URL, Three Mobile Platforms')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                {t(
                  'Android、iOS 与 HarmonyOS NEXT 作为平等的一等公民托管在同一 App 与多渠道（release / beta / dev / 自定义）下，历史构建永久留存，测试人员扫码即识别系统并安装。',
                  'Android, iOS, and HarmonyOS NEXT live as first-class peers under one App and multi-channel hierarchy (release, beta, dev, custom), retaining every historical build permanently.',
                )}
              </p>
            </div>
            <a
              href={routeHref({ page: 'docs', slug: 'ota' })}
              onClick={(e) => handleDocLink(e, { page: 'docs', slug: 'ota' })}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] no-underline hover:text-[var(--accent-hover)] hover:underline"
            >
              <span>{t('阅读完整 HTTPS OTA 指南', 'Read full HTTPS OTA guide')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <Tabs
              ariaLabel={t('三端安装包解析与 OTA 细节', 'Tri-platform parsing and OTA specifications')}
              items={platformTabs}
              activeId={platformTab}
              onChange={setPlatformTab}
            />
          </div>
        </div>
      </section>

      {/* ====================================================================
       * 4. Storage Compatibility Matrix (OSS / COS / MinIO / R2 / S3)
       * ==================================================================== */}
      <section id="storage" className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
          <div className="max-w-[68ch]">
            <h2 className="m-0 text-2xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.875rem]">
              {t('开箱兼容主流 S3 / OSS / COS 对象存储', 'Native S3 SigV4 Compatibility Matrix')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {t(
                '选择你的对象存储服务商，一键复制可直接运行的 .env 片段。Stribe 原生区分 virtual-host 与 path 寻址模式，并支持 proxy 私有桶代理或 presign 302 直链下载。',
                'Select your object storage provider for a ready-to-copy .env block. Stribe explicitly handles virtual-host vs path addressing and proxy vs presign delivery.',
              )}
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Left provider selector & behavioral specs */}
            <div className="space-y-4 lg:col-span-5">
              <div
                className="flex flex-wrap gap-2"
                role="radiogroup"
                aria-label={t('选择 S3 兼容存储商', 'Select S3-compatible provider')}
              >
                {STORAGE_PROVIDERS.map((provider) => {
                  const active = provider.id === storageTab;
                  return (
                    <button
                      key={provider.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setStorageTab(provider.id)}
                      className={`cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                        active
                          ? 'border-[var(--brand-border)] bg-[var(--brand-tint)] text-[var(--brand-text)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {t(provider.name.zh, provider.name.en)}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="rounded border border-[var(--accent-border)] bg-[var(--accent-tint)] px-2 py-0.5 text-[var(--accent)]">
                    url_style={selectedProvider.urlStyle}
                  </span>
                  <span className="rounded border border-[var(--status-ok-border)] bg-[var(--status-ok-tint)] px-2 py-0.5 text-[var(--status-ok)]">
                    download_mode={selectedProvider.recommendedDownloadMode}
                  </span>
                </div>
                <p className="m-0 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {t(selectedProvider.note.zh, selectedProvider.note.en)}
                </p>
                <div className="border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--ink-muted)]">
                  {t(
                    '开发与测试环境同样支持 STRIBE_STORAGE_BACKEND=local（原子临时文件写入 + 严格路径穿越校验）。',
                    'Local development also ships with STRIBE_STORAGE_BACKEND=local (atomic temp-file writes with strict path-traversal rejection).',
                  )}
                </div>
              </div>

              <a
                href={routeHref({ page: 'docs', slug: 'storage' })}
                onClick={(e) => handleDocLink(e, { page: 'docs', slug: 'storage' })}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] no-underline hover:text-[var(--accent-hover)] hover:underline"
              >
                <span>{t('查看存储架构与环境变量详情', 'View storage architecture & full .env reference')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* Right live .env snippet */}
            <div className="lg:col-span-7">
              <CodeBlock
                label={`.env — ${t(selectedProvider.name.zh, selectedProvider.name.en)}`}
                code={selectedProvider.envSnippet}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * 5. AI-Native & CI/CD Integration Section
       * ==================================================================== */}
      <section id="ai-mcp" className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
          <div className="max-w-[68ch]">
            <h2 className="m-0 text-2xl font-bold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.875rem]">
              {t('面向 CI/CD 流水线与 AI Agent 的一等接口', 'Built for CI/CD Pipelines and AI Agents Alike')}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {t(
                '同一套细粒度作用域 API Token（stb_...）同时守护 REST 上传接口与原生 MCP 服务端。流水线用一行 curl 发布构建，研发与测试团队直接通过 Cursor、Claude 或 Codex 检索版本并生成发版通知。',
                'Scoped Personal Access Tokens (stb_...) govern both REST v1 uploads and the native MCP server. Pipelines push builds with a single curl command, while engineers query releases and generate QA distribution announcements straight from Cursor, Claude, or Codex.',
              )}
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Left: CI/CD + Scoped Token model */}
            <div className="space-y-4 lg:col-span-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                <Terminal className="h-4 w-4 text-[var(--brand-text)]" aria-hidden="true" />
                <span>{t('一行 curl 完成 CI/CD 产物上传', 'Single-Command CI/CD Release Upload')}</span>
              </div>

              <CodeBlock label="POST /api/v1/apps/:slug/releases" code={CI_UPLOAD_CURL_SNIPPET} />

              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
                  <KeyRound className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  <span>{t('细粒度 Token Scope 与可选应用白名单', 'Scoped Token Permissions + Optional App Allowlist')}</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {[
                    'apps:read',
                    'apps:write',
                    'releases:read',
                    'releases:write',
                    'mcp',
                    'admin',
                  ].map((scope) => (
                    <span
                      key={scope}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--ink-primary)]"
                    >
                      {scope}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-xs">
                  <a
                    href={routeHref({ page: 'docs', slug: 'api' })}
                    onClick={(e) => handleDocLink(e, { page: 'docs', slug: 'api' })}
                    className="font-medium text-[var(--accent)] no-underline hover:underline"
                  >
                    {t('REST API & GitHub Actions / Fastlane ->', 'REST API & GitHub Actions / Fastlane ->')}
                  </a>
                  <a
                    href={routeHref({ page: 'docs', slug: 'security' })}
                    onClick={(e) => handleDocLink(e, { page: 'docs', slug: 'security' })}
                    className="font-medium text-[var(--accent)] no-underline hover:underline"
                  >
                    {t('安全与 RBAC 模型 ->', 'Security & RBAC Model ->')}
                  </a>
                </div>
              </div>
            </div>

            {/* Right: AI & MCP Protocol Hub */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 lg:col-span-6">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--ink-primary)]">
                  {t('原生 MCP Server · OpenAPI 3.1 · /llms.txt', 'Native MCP Server · OpenAPI 3.1 · /llms.txt')}
                </span>
                <a
                  href={routeHref({ page: 'docs', slug: 'mcp' })}
                  onClick={(e) => handleDocLink(e, { page: 'docs', slug: 'mcp' })}
                  className="text-xs font-medium text-[var(--accent)] no-underline hover:underline"
                >
                  {t('完整 MCP 文档 ->', 'Full MCP docs ->')}
                </a>
              </div>
              <Tabs
                ariaLabel={t('AI 与 MCP 接入配置切换', 'AI and MCP integration tabs')}
                items={aiTabs}
                activeId={aiTab}
                onChange={setAiTab}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * 6. Closing Documentation & Deployment Strip
       * ==================================================================== */}
      <section className="bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 sm:flex-row sm:items-center">
          <div className="max-w-[58ch]">
            <h2 className="m-0 text-xl font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-2xl">
              {t('五分钟内完成公司内网私有部署', 'Deploy on Your Own Infrastructure in Minutes')}
            </h2>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              {t(
                '零外部字体或脚本 CDN，内网无外网出口也可顺畅运行。查阅完整文档配置 Docker Compose、对象存储、HTTPS OTA 与权限策略。',
                'Zero third-party font or script CDNs — engineered for private intranets and mainland China networks. Explore the complete documentation to configure Docker Compose, S3/OSS/COS, HTTPS OTA, and RBAC.',
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={routeHref({ page: 'docs', slug: 'quickstart' })}
              onClick={(e) => handleDocLink(e, { page: 'docs', slug: 'quickstart' })}
              className="inline-flex items-center gap-2 rounded-md bg-[var(--brand-action)] px-4 py-2.5 text-sm font-semibold text-[var(--brand-action-ink)] no-underline transition-colors hover:bg-[var(--brand-action-hover)]"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>{t('进入文档中心', 'Open Documentation')}</span>
            </a>
            <a
              href={routeHref({ page: 'docs', slug: 'env' })}
              onClick={(e) => handleDocLink(e, { page: 'docs', slug: 'env' })}
              className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors hover:bg-[var(--bg-subtle)]"
            >
              <span>{t('环境变量速查 (.env)', '.env Reference')}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

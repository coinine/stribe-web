export interface BilingualText {
  zh: string;
  en: string;
}

export interface CrateSpec {
  name: string;
  role: BilingualText;
  internals: BilingualText;
  boundary: BilingualText;
}

export interface PlatformDemoBuild {
  id: 'android' | 'ios' | 'harmony';
  name: string;
  ext: string;
  bundleId: string;
  versionName: string;
  versionCode: string;
  fileSize: string;
  minOs: string;
  sha256Short: string;
  installLabel: BilingualText;
  installScheme: string;
  secondaryDetail: BilingualText;
  metaRows: Array<{ label: BilingualText; value: string }>;
}

export interface StorageProviderSpec {
  id: 'oss' | 'cos' | 'minio' | 'r2' | 's3';
  name: BilingualText;
  urlStyle: 'virtual-host' | 'path';
  recommendedDownloadMode: 'proxy' | 'presign';
  note: BilingualText;
  envSnippet: string;
}

export const INSPECTOR_DOWNLOAD_BUILDS: PlatformDemoBuild[] = [
  {
    id: 'android',
    name: 'Android',
    ext: '.apk',
    bundleId: 'com.acme.workspace',
    versionName: '2.4.1',
    versionCode: '20401',
    fileSize: '42.6 MB',
    minOs: 'API 26 (Android 8.0)',
    sha256Short: '8f3c...9a1e',
    installLabel: { zh: '直接下载 APK 安装包', en: 'Download APK Package' },
    installScheme: 'https://apps.example.com/dl/rel_01j9.../package',
    secondaryDetail: {
      zh: '纯 Rust 解析二进制 AXML 清单与 lib/ ABI 列表，零内存缓冲流式直传。',
      en: 'Pure-Rust binary AXML & ABI extraction with zero-OOM streaming delivery.',
    },
    metaRows: [
      { label: { zh: '包名', en: 'Package' }, value: 'com.acme.workspace' },
      { label: { zh: 'ABI 架构', en: 'ABIs' }, value: 'arm64-v8a, armeabi-v7a' },
      { label: { zh: '最低 SDK', en: 'Min SDK' }, value: 'API 26 / Target 35' },
      { label: { zh: '校验和', en: 'SHA-256' }, value: '8f3c4b...9a1e70' },
    ],
  },
  {
    id: 'ios',
    name: 'iOS',
    ext: '.ipa',
    bundleId: 'com.acme.workspace',
    versionName: '2.4.1',
    versionCode: '418',
    fileSize: '58.3 MB',
    minOs: 'iOS 15.0',
    sha256Short: '41d2...c07f',
    installLabel: { zh: '通过 iOS OTA 安装', en: 'Install via iOS OTA' },
    installScheme:
      'itms-services://?action=download-manifest&url=https%3A%2F%2Fapps.example.com%2Fota%2Fios%2Frel_01j9%2Fmanifest.plist',
    secondaryDetail: {
      zh: '自动解包 embedded.mobileprovision 描述文件并还原 Apple CgBI PNG 图标。',
      en: 'Parses embedded.mobileprovision profiles and un-crushes Apple CgBI PNG icons.',
    },
    metaRows: [
      { label: { zh: 'Bundle ID', en: 'Bundle ID' }, value: 'com.acme.workspace' },
      { label: { zh: '签名类型', en: 'Profile' }, value: 'Enterprise (In-House)' },
      { label: { zh: '最低系统', en: 'Min OS' }, value: 'iOS 15.0 (iPhone, iPad)' },
      { label: { zh: 'OTA 清单', en: 'Manifest' }, value: '/ota/ios/rel_01j9/manifest.plist' },
    ],
  },
  {
    id: 'harmony',
    name: 'HarmonyOS',
    ext: '.hap',
    bundleId: 'com.acme.workspace.hm',
    versionName: '2.4.1',
    versionCode: '2040100',
    fileSize: '36.8 MB',
    minOs: 'HarmonyOS NEXT',
    sha256Short: 'e7a9...21bc',
    installLabel: { zh: 'HarmonyOS 企业 OTA 安装', en: 'HarmonyOS Enterprise OTA' },
    installScheme:
      'store://enterprise/manifest?url=https%3A%2F%2Fapps.example.com%2Fota%2Fharmony%2Frel_01j9%2Fmanifest.json5',
    secondaryDetail: {
      zh: '生成完整 deployDomain 与 SHA-256 packageHash，自动走同源流式代理。',
      en: 'Emits deployDomain + SHA-256 packageHash with automatic same-origin proxy.',
    },
    metaRows: [
      { label: { zh: 'Bundle Name', en: 'Bundle Name' }, value: 'com.acme.workspace.hm' },
      { label: { zh: '模块类型', en: 'Module' }, value: 'entry (phone, tablet)' },
      { label: { zh: '部署域名', en: 'Deploy Domain' }, value: 'apps.example.com' },
      { label: { zh: 'OTA 清单', en: 'Manifest' }, value: '/ota/harmony/rel_01j9/manifest.json5' },
    ],
  },
];

export const SAMPLE_IOS_MANIFEST_PLIST = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
  "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>items</key>
  <array>
    <dict>
      <key>assets</key>
      <array>
        <dict>
          <key>kind</key>
          <string>software-package</string>
          <key>url</key>
          <string>https://apps.example.com/dl/rel_01j9/package</string>
        </dict>
        <dict>
          <key>kind</key>
          <string>display-image</string>
          <key>needs-shine</key>
          <false/>
          <key>url</key>
          <string>https://apps.example.com/dl/rel_01j9/icon</string>
        </dict>
      </array>
      <key>metadata</key>
      <dict>
        <key>bundle-identifier</key>
        <string>com.acme.workspace</string>
        <key>bundle-version</key>
        <string>2.4.1</string>
        <key>kind</key>
        <string>software</string>
        <key>title</key>
        <string>Acme Workspace</string>
      </dict>
    </dict>
  </array>
</dict>
</plist>`;

export const SAMPLE_HARMONY_MANIFEST_JSON5 = `{
  "app": {
    "bundleName": "com.acme.workspace.hm",
    "bundleType": "app",
    "versionCode": 2040100,
    "versionName": "2.4.1",
    "label": "Acme Workspace",
    "deployDomain": "apps.example.com",
    "minCompatibleVersionCode": 2000000,
    "icons": {
      "normal": "https://apps.example.com/dl/rel_01j9/icon",
      "large": "https://apps.example.com/dl/rel_01j9/icon"
    },
    "modules": [
      {
        "name": "entry",
        "type": "entry",
        "deviceTypes": ["phone", "tablet"],
        "packageUrl": "https://apps.example.com/dl/rel_01j9/package",
        "packageHash": "e7a94c8f10d3...21bc8a40e912"
      }
    ]
  }
}`;

export const SAMPLE_MCP_REQUEST = `POST /mcp HTTP/1.1
Authorization: Bearer stb_live_...
Content-Type: application/json

{
  "jsonrpc": "2.0",
  "id": 7,
  "method": "tools/call",
  "params": {
    "name": "get_install_links",
    "arguments": { "app_slug": "acme", "channel_slug": "beta" }
  }
}`;

export const SAMPLE_MCP_RESPONSE = `{
  "jsonrpc": "2.0",
  "id": 7,
  "result": {
    "content": [{
      "type": "text",
      "text": "{\\"download_page\\":\\"https://apps.example.com/d/acme?channel=beta\\",\\"short_url\\":\\"https://apps.example.com/s/acme\\",\\"platforms\\":{\\"android\\":\\"https://apps.example.com/dl/rel_a/package\\",\\"ios\\":\\"itms-services://?action=download-manifest&url=...\\",\\"harmony\\":\\"store://enterprise/manifest?url=...\\"}}"
    }]
  }
}`;

export const WORKSPACE_CRATES: CrateSpec[] = [
  {
    name: 'stribe-core',
    role: {
      zh: '领域模型、RBAC 授权策略、OTA 清单渲染与服务编排',
      en: 'Domain models, RBAC Policy engine, OTA manifest renderers, and services',
    },
    internals: {
      zh: 'App / Channel / Release / ShortLink、Argon2id、SHA-256、manifest.plist / manifest.json5',
      en: 'App / Channel / Release / ShortLink, Argon2id, SHA-256, plist & json5 renderers',
    },
    boundary: {
      zh: '零基础设施依赖，仅声明 Repository / ObjectStorage / PackageParser Trait（DIP）',
      en: 'Zero infra deps; defines Repository, ObjectStorage, and PackageParser ports (DIP)',
    },
  },
  {
    name: 'stribe-parser',
    role: {
      zh: '纯 Rust 移动安装包二进制解析器（CompositeParser）',
      en: 'Pure-Rust binary mobile package parser (CompositeParser)',
    },
    internals: {
      zh: 'APK 二进制 AXML + ABI、IPA Info.plist + mobileprovision + CgBI PNG 还原、HAP module.json5',
      en: 'APK binary AXML + ABIs, IPA Info.plist + mobileprovision + CgBI PNG, HAP module.json5',
    },
    boundary: {
      zh: '直接从磁盘流式读取 ZIP，拒绝整包载入内存；无外部 CLI / Python / Ruby 依赖',
      en: 'Reads ZIP entries from disk without buffering whole artifacts; zero external binaries',
    },
  },
  {
    name: 'stribe-storage',
    role: {
      zh: 'S3 兼容对象存储（SigV4）与本地文件系统适配器',
      en: 'S3-compatible ObjectStorage (SigV4) and LocalStorage adapters',
    },
    internals: {
      zh: 'AWS4-HMAC-SHA256 请求/预签名、VirtualHost 与 Path 风格、tokio ReaderStream 流式上传下载',
      en: 'AWS4-HMAC-SHA256 header & query signing, VirtualHost/Path styles, tokio ReaderStream I/O',
    },
    boundary: {
      zh: '大包上传直传磁盘临时文件再流式 PUT（UNSIGNED-PAYLOAD），LocalStorage 严格拦截路径穿越',
      en: 'Streams temp files via UNSIGNED-PAYLOAD PUT; LocalStorage enforces path-traversal guards',
    },
  },
  {
    name: 'stribe-db',
    role: {
      zh: 'SQLite WAL 持久化层与嵌入式迁移管理',
      en: 'SQLite WAL persistence layer and embedded schema migrations',
    },
    internals: {
      zh: 'sqlx 运行时查询、PRAGMA journal_mode=WAL / foreign_keys=ON、9 张核心表与单次 JOIN 鉴权',
      en: 'Runtime sqlx queries, WAL + foreign_keys pragmas, 9 core tables, single-JOIN auth lookups',
    },
    boundary: {
      zh: '按聚合拆分 repos/ 子模块（users / sessions / tokens / apps / channels / releases / short_links / audit）',
      en: 'Split into focused repos/ submodules implementing stribe-core traits cleanly',
    },
  },
  {
    name: 'stribe-mcp',
    role: {
      zh: 'Model Context Protocol (JSON-RPC 2.0) 服务端',
      en: 'Model Context Protocol (JSON-RPC 2.0) server',
    },
    internals: {
      zh: '15 个只读/写入工具、3 个资源模板、2 个发布 Prompt，支持单条与 Batch 请求',
      en: '15 tools, 3 resources, 2 release prompts; supports single and JSON-RPC batch calls',
    },
    boundary: {
      zh: '复用统一 Policy::can_use_mcp 与 Token Scope 校验，兼容 Streamable HTTP 与 stdio',
      en: 'Enforces Policy::can_use_mcp & token scopes; powers both /mcp HTTP and stdio transport',
    },
  },
  {
    name: 'stribe-server',
    role: {
      zh: 'Axum HTTP 服务端、CLI 入口与嵌入式管理台静态资源',
      en: 'Axum HTTP server, CLI entrypoint, and rust-embed console assets',
    },
    internals: {
      zh: 'REST API v1、CSRF Origin 校验、OpenAPI 3.1、/llms.txt、OG 标签注入、stribe serve / mcp',
      en: 'REST API v1, CSRF Origin check, OpenAPI 3.1, /llms.txt, OG tag injection, CLI subcommands',
    },
    boundary: {
      zh: '唯一组合根（Composition Root），将后端服务与前端 SPA 打包为单一可执行文件',
      en: 'Single composition root compiling backend + embedded web console into one binary',
    },
  },
];

export const STORAGE_PROVIDERS: StorageProviderSpec[] = [
  {
    id: 'oss',
    name: { zh: '阿里云 OSS', en: 'Aliyun OSS' },
    urlStyle: 'virtual-host',
    recommendedDownloadMode: 'proxy',
    note: {
      zh: '阿里云 OSS 要求 virtual-host 域名访问模式；私有 Bucket 搭配 proxy 模式免配置外网公读，且天然满足 HarmonyOS 同源 OTA 要求。',
      en: 'Aliyun OSS requires virtual-host addressing. Pairing private buckets with proxy mode avoids public read ACLs and satisfies HarmonyOS same-origin OTA automatically.',
    },
    envSnippet: `STRIBE_STORAGE_BACKEND=s3
STRIBE_S3_ENDPOINT=https://oss-cn-shanghai.aliyuncs.com
STRIBE_S3_REGION=cn-shanghai
STRIBE_S3_BUCKET=company-apps
STRIBE_S3_ACCESS_KEY_ID=LTAI5t...
STRIBE_S3_SECRET_ACCESS_KEY=...
STRIBE_S3_KEY_PREFIX=stribe/
STRIBE_S3_URL_STYLE=virtual-host
STRIBE_STORAGE_DOWNLOAD_MODE=proxy`,
  },
  {
    id: 'cos',
    name: { zh: '腾讯云 COS', en: 'Tencent COS' },
    urlStyle: 'virtual-host',
    recommendedDownloadMode: 'presign',
    note: {
      zh: '腾讯云 COS Bucket 名称需携带 APPID 后缀。开启 presign 可由 COS 边节点直出 Android/iOS 安装包，HarmonyOS 清单仍自动使用同源代理。',
      en: 'Tencent COS buckets include the numeric APPID suffix. Presign offloads Android/iOS binary traffic directly to COS while HarmonyOS OTA stays same-origin proxied.',
    },
    envSnippet: `STRIBE_STORAGE_BACKEND=s3
STRIBE_S3_ENDPOINT=https://cos.ap-shanghai.myqcloud.com
STRIBE_S3_REGION=ap-shanghai
STRIBE_S3_BUCKET=company-apps-1250000000
STRIBE_S3_ACCESS_KEY_ID=AKID...
STRIBE_S3_SECRET_ACCESS_KEY=...
STRIBE_S3_KEY_PREFIX=stribe/
STRIBE_S3_URL_STYLE=virtual-host
STRIBE_STORAGE_DOWNLOAD_MODE=presign
STRIBE_S3_PRESIGN_TTL_SECS=3600`,
  },
  {
    id: 'minio',
    name: { zh: 'MinIO 自建集群', en: 'Self-Hosted MinIO' },
    urlStyle: 'path',
    recommendedDownloadMode: 'proxy',
    note: {
      zh: '内网 Docker / Kubernetes 部署 MinIO 时使用 path 路径风格，配合 proxy 模式只需暴露 Stribe 单一 HTTPS 入口，无需将 MinIO 暴露至公网。',
      en: 'Use path-style addressing for internal MinIO deployments. Proxy mode lets you expose only Stribe over HTTPS while keeping MinIO strictly inside the private network.',
    },
    envSnippet: `STRIBE_STORAGE_BACKEND=s3
STRIBE_S3_ENDPOINT=http://minio:9000
STRIBE_S3_REGION=us-east-1
STRIBE_S3_BUCKET=stribe
STRIBE_S3_ACCESS_KEY_ID=minioadmin
STRIBE_S3_SECRET_ACCESS_KEY=minioadmin
STRIBE_S3_KEY_PREFIX=stribe/
STRIBE_S3_URL_STYLE=path
STRIBE_STORAGE_DOWNLOAD_MODE=proxy`,
  },
  {
    id: 'r2',
    name: { zh: 'Cloudflare R2', en: 'Cloudflare R2' },
    urlStyle: 'path',
    recommendedDownloadMode: 'presign',
    note: {
      zh: 'Cloudflare R2 使用 region=auto 与 path 风格；也可配置 STRIBE_S3_PUBLIC_BASE_URL 对接自定义域名与零出口流量分发。',
      en: 'Cloudflare R2 uses region=auto with path-style URLs. Optionally set STRIBE_S3_PUBLIC_BASE_URL to serve downloads through your custom R2 domain.',
    },
    envSnippet: `STRIBE_STORAGE_BACKEND=s3
STRIBE_S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
STRIBE_S3_REGION=auto
STRIBE_S3_BUCKET=stribe-artifacts
STRIBE_S3_ACCESS_KEY_ID=...
STRIBE_S3_SECRET_ACCESS_KEY=...
STRIBE_S3_KEY_PREFIX=stribe/
STRIBE_S3_URL_STYLE=path
STRIBE_STORAGE_DOWNLOAD_MODE=presign`,
  },
  {
    id: 's3',
    name: { zh: 'AWS S3', en: 'AWS S3' },
    urlStyle: 'virtual-host',
    recommendedDownloadMode: 'presign',
    note: {
      zh: '标准 AWS S3 采用 virtual-host 寻址和标准 AWS4-HMAC-SHA256 签名，可直接通过临时预签名 URL 或 CloudFront 自定义域名交付。',
      en: 'Standard AWS S3 with virtual-host addressing and RFC-compliant AWS4-HMAC-SHA256 signing, compatible with presigned GET redirects or CloudFront custom domains.',
    },
    envSnippet: `STRIBE_STORAGE_BACKEND=s3
STRIBE_S3_ENDPOINT=https://s3.ap-northeast-1.amazonaws.com
STRIBE_S3_REGION=ap-northeast-1
STRIBE_S3_BUCKET=acme-internal-apps
STRIBE_S3_ACCESS_KEY_ID=AKIA...
STRIBE_S3_SECRET_ACCESS_KEY=...
STRIBE_S3_KEY_PREFIX=stribe/
STRIBE_S3_URL_STYLE=virtual-host
STRIBE_STORAGE_DOWNLOAD_MODE=presign`,
  },
];

export const CI_UPLOAD_CURL_SNIPPET = `curl -fsSL -X POST "https://apps.example.com/api/v1/apps/acme/releases" \\
  -H "Authorization: Bearer $STRIBE_API_TOKEN" \\
  -F "file=@./build/app-release.apk" \\
  -F "channel=beta" \\
  -F "changelog=Fix login session refresh and HarmonyOS layout"`;

export const MCP_CLIENT_CONFIG_JSON = `{
  "mcpServers": {
    "stribe": {
      "url": "https://apps.example.com/mcp",
      "headers": {
        "Authorization": "Bearer stb_your_scoped_mcp_token"
      }
    }
  }
}`;

export const LLMS_TXT_PREVIEW = `# Stribe — Internal App Distribution Platform
> Self-hosted Rust distribution server for Android (.apk), iOS (.ipa), and HarmonyOS NEXT (.hap).

## Discovery & Machine Contracts
- OpenAPI 3.1: https://apps.example.com/api/v1/openapi.json
- MCP Streamable HTTP: POST https://apps.example.com/mcp (Bearer stb_... with 'mcp' scope)
- Health: GET /healthz | Readiness: GET /readyz

## Core REST Endpoints
- POST /api/v1/apps/:slug/releases   (multipart/form-data: file, channel?, changelog?)
- GET  /api/v1/apps/:slug/releases   (?channel=&platform=&limit=&offset=)
- POST /api/v1/short-links           (target_type: app | channel | release)
- GET  /ota/ios/:id/manifest.plist   (iOS itms-services:// XML manifest)
- GET  /ota/harmony/:id/manifest.json5 (HarmonyOS NEXT enterprise manifest)`;

export const MCP_TOOLS_LIST: Array<{ name: string; scope: string; desc: BilingualText }> = [
  {
    name: 'get_platform_overview',
    scope: 'apps:read',
    desc: { zh: '获取平台应用数、版本数、下载量与最近构建列表', en: 'Platform totals and recent builds across Android/iOS/HarmonyOS' },
  },
  {
    name: 'list_apps',
    scope: 'apps:read',
    desc: { zh: '列出当前凭证可访问的应用、各端最新构建与主短链', en: 'List accessible apps with latest tri-platform summaries & short links' },
  },
  {
    name: 'get_app',
    scope: 'apps:read',
    desc: { zh: '读取单个应用详情、渠道、三端最新版本与短链列表', en: 'Inspect app metadata, channels, latest builds, and short links' },
  },
  {
    name: 'create_app',
    scope: 'apps:write',
    desc: { zh: '创建新应用并自动初始化默认渠道与短链接', en: 'Create an app with default channels and primary short link' },
  },
  {
    name: 'update_app',
    scope: 'apps:write',
    desc: { zh: '更新应用名称、描述、访问可见性或默认渠道', en: 'Update app metadata, visibility, or default channel' },
  },
  {
    name: 'list_channels',
    scope: 'apps:read',
    desc: { zh: '查看应用下的所有分发渠道（release / beta / dev 等）', en: 'List release channels configured on an app' },
  },
  {
    name: 'create_channel',
    scope: 'apps:write',
    desc: { zh: '为应用新增自定义分发渠道', en: 'Add a custom release channel to an app' },
  },
  {
    name: 'list_releases',
    scope: 'releases:read',
    desc: { zh: '按渠道与平台分页筛选完整历史版本记录', en: 'Filter permanent release history by channel and platform' },
  },
  {
    name: 'get_release',
    scope: 'releases:read',
    desc: { zh: '查看单次构建 SHA-256、解析元数据与 OTA 安装链接', en: 'Get release SHA-256, parsed metadata, and computed OTA install URLs' },
  },
  {
    name: 'update_release',
    scope: 'releases:write',
    desc: { zh: '修改版本更新日志或启用/停用构建', en: 'Edit release changelog or toggle enabled status' },
  },
  {
    name: 'delete_release',
    scope: 'releases:write',
    desc: { zh: '删除构建记录并清理对应的对象存储文件', en: 'Delete a release record and remove its object storage artifact' },
  },
  {
    name: 'get_install_links',
    scope: 'releases:read',
    desc: { zh: '单次调用返回下载页、短链及三端最新安装链接', en: 'Return download page, short URL, and latest Android/iOS/HarmonyOS install links' },
  },
  {
    name: 'list_short_links',
    scope: 'apps:read',
    desc: { zh: '查询全局或指定应用的 /s/{code} 短链接与点击量', en: 'List /s/{code} short links and click counts' },
  },
  {
    name: 'create_short_link',
    scope: 'shortlinks:write',
    desc: { zh: '创建指向应用/渠道/固定版本或指定平台的短链接', en: 'Create short links targeting an app, channel, release, or platform' },
  },
  {
    name: 'toggle_short_link',
    scope: 'shortlinks:write',
    desc: { zh: '启用或停用已有的分发短链接', en: 'Activate or deactivate an existing short link' },
  },
];

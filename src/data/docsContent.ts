import type { DocSlug } from '../lib/router';
import { MCP_CLIENT_CONFIG_JSON, MCP_TOOLS_LIST, SAMPLE_HARMONY_MANIFEST_JSON5, SAMPLE_IOS_MANIFEST_PLIST } from './siteContent';

export interface DocHeading {
  id: string;
  zh: string;
  en: string;
}

export type DocBlock =
  | { type: 'p'; zh: string; en: string }
  | { type: 'h2'; id: string; zh: string; en: string }
  | { type: 'h3'; zh: string; en: string }
  | { type: 'list'; items: Array<{ zh: string; en: string }> }
  | { type: 'code'; label: string; language: string; code: string }
  | { type: 'note'; tone: 'info' | 'warning'; titleZh: string; titleEn: string; zh: string; en: string }
  | {
      type: 'table';
      captionZh: string;
      captionEn: string;
      headers: Array<{ zh: string; en: string }>;
      rows: Array<Array<{ zh: string; en: string; mono?: boolean }>>;
    };

export interface DocPageData {
  slug: DocSlug;
  navLabelZh: string;
  navLabelEn: string;
  titleZh: string;
  titleEn: string;
  summaryZh: string;
  summaryEn: string;
  blocks: DocBlock[];
}

export const DOC_PAGES: DocPageData[] = [
  {
    slug: 'quickstart',
    navLabelZh: '快速部署与 Docker Compose',
    navLabelEn: 'Quickstart & Docker Compose',
    titleZh: '快速部署与 Docker Compose',
    titleEn: 'Quickstart & Docker Compose',
    summaryZh:
      '通过单一容器启动 Stribe 服务端与内置 Web 控制台，挂载 SQLite WAL 数据卷，并在 HTTPS 反向代理后启用 iOS 与 HarmonyOS NEXT 企业级 OTA 分发。',
    summaryEn:
      'Launch the single-container Stribe server with its embedded web console, SQLite WAL persistence, and HTTPS reverse proxy for Android, iOS, and HarmonyOS NEXT OTA distribution.',
    blocks: [
      { type: 'h2', id: 'docker-compose', zh: 'Docker Compose 最小部署', en: 'Minimal Docker Compose Setup' },
      {
        type: 'p',
        zh: 'Stribe 将 Axum 后端、纯 Rust 解析器、S3 SigV4 客户端与静态管理台编译为单一可执行文件。创建一个 docker-compose.yml 并指定 STRIBE_PUBLIC_URL 即可启动：',
        en: 'Stribe compiles the Axum backend, pure-Rust binary package parsers, S3 SigV4 client, and embedded web console into a single binary. Start with a minimal docker-compose.yml:',
      },
      {
        type: 'code',
        label: 'docker-compose.yml',
        language: 'yaml',
        code: `services:
  stribe:
    image: ghcr.io/coinine/stribe:latest
    container_name: stribe
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:8080"
    env_file:
      - .env
    volumes:
      - stribe_data:/data
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:8080/healthz"]
      interval: 30s
      timeout: 5s
      retries: 3

volumes:
  stribe_data:`,
      },
      {
        type: 'code',
        label: 'shell',
        language: 'bash',
        code: `cp .env.example .env
# 编辑 .env，设置 STRIBE_PUBLIC_URL=https://apps.example.com 与 S3 / OSS / COS 凭证
docker compose up -d
curl -s http://127.0.0.1:8080/readyz`,
      },
      { type: 'h2', id: 'bootstrap', zh: '首次管理员初始化', en: 'First-Run Admin Bootstrap' },
      {
        type: 'p',
        zh: 'Stribe 支持两种首次启动初始化方式，适合交互式内网部署和无人值守基础设施自动化：',
        en: 'Stribe supports two first-run bootstrap paths to fit both interactive intranet setup and automated provisioning:',
      },
      {
        type: 'list',
        items: [
          {
            zh: '交互式引导：保持 STRIBE_ADMIN_USERNAME 为空，首次访问 Web 控制台时系统检测 needs_setup=true，自动进入创建管理员界面（POST /api/v1/auth/bootstrap）。',
            en: 'Interactive Setup: Leave STRIBE_ADMIN_USERNAME empty. Visiting the web console detects needs_setup=true and presents the admin creation flow (POST /api/v1/auth/bootstrap).',
          },
          {
            zh: '环境变量自动初始化：预先在 .env 中设置 STRIBE_ADMIN_USERNAME、STRIBE_ADMIN_PASSWORD 与可选的 STRIBE_ADMIN_EMAIL；当数据库尚无用户时自动创建初始管理员并写入 Argon2id 哈希。',
            en: 'Environment Bootstrap: Set STRIBE_ADMIN_USERNAME, STRIBE_ADMIN_PASSWORD, and optional STRIBE_ADMIN_EMAIL. If zero users exist in SQLite, Stribe provisions the initial admin using Argon2id hashing.',
          },
        ],
      },
      { type: 'h2', id: 'reverse-proxy', zh: 'HTTPS 反向代理配置（Nginx / Caddy）', en: 'HTTPS Reverse Proxy (Nginx / Caddy)' },
      {
        type: 'note',
        tone: 'warning',
        titleZh: 'iOS 与 HarmonyOS OTA 强制要求受信任 HTTPS',
        titleEn: 'Trusted HTTPS Is Mandatory for iOS & HarmonyOS OTA',
        zh: '请确保 STRIBE_PUBLIC_URL 使用 https:// 协议并开启 STRIBE_COOKIE_SECURE=true，同时在反代层放开上传体积限制（如 512m）并关闭上传缓冲以保持流式写入。',
        en: 'Configure STRIBE_PUBLIC_URL with https://, set STRIBE_COOKIE_SECURE=true, and raise the reverse proxy upload body limit (e.g. 512m) with request buffering disabled so uploads stream directly.',
      },
      {
        type: 'code',
        label: 'nginx.conf',
        language: 'nginx',
        code: `server {
    listen 443 ssl http2;
    server_name apps.example.com;

    client_max_body_size 512m;
    proxy_request_buffering off;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`,
      },
      { type: 'h2', id: 'subpath', zh: '二级目录部署（可选）', en: 'Subpath Deployment (Optional)' },
      {
        type: 'p',
        zh: '只需将 STRIBE_PUBLIC_URL 设为带前缀的地址（例如 https://example.com/stribe），同一个二进制会自动挂载所有路由、限定 Cookie Path、注入前端 <base href> 并重写 OTA 清单地址，无需重新编译前端。反向代理保持路径原样透传即可：',
        en: 'Set STRIBE_PUBLIC_URL to a subpath (e.g. https://example.com/stribe). The same binary automatically mounts routes, scopes cookie paths, injects frontend <base href>, and rewrites OTA manifests without rebuilding. Forward the prefix untouched from your proxy:',
      },
      {
        type: 'code',
        label: 'nginx-subpath.conf',
        language: 'nginx',
        code: `location /stribe/ {
    # 注意不要在末尾加 "/" 剥离前缀，Stribe 会直接按 STRIBE_PUBLIC_URL 路由
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}`,
      },
      { type: 'h2', id: 'ops-cli', zh: '健康检查与 CLI 子命令', en: 'Health Probes & CLI Subcommands' },
      {
        type: 'table',
        captionZh: 'Stribe 运维端点与 CLI 命令',
        captionEn: 'Stribe operational endpoints and CLI commands',
        headers: [
          { zh: '端点 / 命令', en: 'Endpoint / Command' },
          { zh: '作用说明', en: 'Behavior' },
        ],
        rows: [
          [
            { zh: 'GET /healthz', en: 'GET /healthz', mono: true },
            { zh: '轻量存活探针，返回 {"status":"ok"}', en: 'Liveness probe returning {"status":"ok"}' },
          ],
          [
            { zh: 'GET /readyz', en: 'GET /readyz', mono: true },
            {
              zh: '检查 SQLite SELECT 1 与当前存储后端状态（"s3" 或 "local"）',
              en: 'Checks SQLite SELECT 1 connectivity and active storage backend ("s3" or "local")',
            },
          ],
          [
            { zh: 'stribe serve', en: 'stribe serve', mono: true },
            { zh: '启动 Axum HTTP 服务端与内置 Web 控制台（默认命令）', en: 'Run the Axum HTTP server and embedded console (default)' },
          ],
          [
            { zh: 'stribe mcp', en: 'stribe mcp', mono: true },
            { zh: '通过 stdio 传输运行本地 MCP 服务端', en: 'Run the MCP server over stdio transport' },
          ],
        ],
      },
    ],
  },
  {
    slug: 'env',
    navLabelZh: '环境变量参考 (.env)',
    navLabelEn: 'Environment Variables',
    titleZh: '环境变量完整参考',
    titleEn: 'Environment Variables Reference',
    summaryZh:
      '以下列表与仓库根目录 .env.example 保持 100% 一致，涵盖服务监听、SQLite WAL 数据库、S3/OSS/COS 对象存储、安全会话、上传限额与日志级别。',
    summaryEn:
      'Every variable below matches Stribe’s root .env.example 1:1 — covering HTTP binding, SQLite WAL persistence, S3-compatible object storage, security controls, and structured logging.',
    blocks: [
      { type: 'h2', id: 'core-vars', zh: '基础服务与数据库', en: 'Server & Database' },
      {
        type: 'table',
        captionZh: '基础服务与数据库环境变量',
        captionEn: 'Server and database environment variables',
        headers: [
          { zh: '变量名', en: 'Variable' },
          { zh: '默认值', en: 'Default' },
          { zh: '说明', en: 'Description' },
        ],
        rows: [
          [
            { zh: 'STRIBE_BIND_ADDR', en: 'STRIBE_BIND_ADDR', mono: true },
            { zh: '0.0.0.0:8080', en: '0.0.0.0:8080', mono: true },
            { zh: 'HTTP 服务监听地址与端口', en: 'Server bind host and port' },
          ],
          [
            { zh: 'STRIBE_PUBLIC_URL', en: 'STRIBE_PUBLIC_URL', mono: true },
            { zh: 'https://apps.example.com', en: 'https://apps.example.com', mono: true },
            {
              zh: '对外访问根 URL（支持根域名或 /stribe 二级目录），用于生成分发链接、OTA 清单、Cookie Path 与默认 CSRF 源',
              en: 'Public base URL (root domain or subpath like /stribe) driving download URLs, OTA manifests, cookie Path, and default CSRF origin',
            },
          ],
          [
            { zh: 'STRIBE_DATABASE_URL', en: 'STRIBE_DATABASE_URL', mono: true },
            { zh: 'sqlite:///data/stribe.db?mode=rwc', en: 'sqlite:///data/stribe.db?mode=rwc', mono: true },
            {
              zh: 'SQLite 数据库文件路径，启动时自动建目录、开启 WAL 与 foreign_keys 并执行迁移',
              en: 'SQLite path; automatically creates parent dirs, enables WAL + foreign_keys, and runs migrations',
            },
          ],
        ],
      },
      { type: 'h2', id: 'storage-vars', zh: '存储后端与 S3 / OSS / COS 配置', en: 'Storage Backend & S3 Options' },
      {
        type: 'table',
        captionZh: '对象存储与本地存储环境变量',
        captionEn: 'Object storage and local storage environment variables',
        headers: [
          { zh: '变量名', en: 'Variable' },
          { zh: '默认值', en: 'Default' },
          { zh: '说明', en: 'Description' },
        ],
        rows: [
          [
            { zh: 'STRIBE_STORAGE_BACKEND', en: 'STRIBE_STORAGE_BACKEND', mono: true },
            { zh: 'local', en: 'local', mono: true },
            { zh: '可选 "s3"（生产推荐）或 "local"（本地开发）', en: '"s3" (production) or "local" (development)' },
          ],
          [
            { zh: 'STRIBE_LOCAL_STORAGE_DIR', en: 'STRIBE_LOCAL_STORAGE_DIR', mono: true },
            { zh: './data/storage', en: './data/storage', mono: true },
            { zh: 'local 模式下安装包与图标存储目录（含路径穿越防护）', en: 'Root directory for local storage adapter (path-traversal protected)' },
          ],
          [
            { zh: 'STRIBE_S3_ENDPOINT', en: 'STRIBE_S3_ENDPOINT', mono: true },
            { zh: '（空）', en: '(empty)', mono: true },
            { zh: 'S3 兼容服务 Endpoint（如 OSS/COS/MinIO/R2 地址）', en: 'S3-compatible endpoint URL (OSS, COS, MinIO, R2, or AWS)' },
          ],
          [
            { zh: 'STRIBE_S3_REGION', en: 'STRIBE_S3_REGION', mono: true },
            { zh: 'us-east-1', en: 'us-east-1', mono: true },
            { zh: 'SigV4 签名使用的 Region（如 cn-shanghai、ap-shanghai、auto）', en: 'Signing region for AWS4-HMAC-SHA256 (e.g. cn-shanghai, ap-shanghai, auto)' },
          ],
          [
            { zh: 'STRIBE_S3_BUCKET', en: 'STRIBE_S3_BUCKET', mono: true },
            { zh: 'stribe', en: 'stribe', mono: true },
            { zh: '目标 Bucket 名称（腾讯云 COS 需包含 APPID 后缀）', en: 'Target bucket name (include APPID suffix for Tencent COS)' },
          ],
          [
            { zh: 'STRIBE_S3_ACCESS_KEY_ID', en: 'STRIBE_S3_ACCESS_KEY_ID', mono: true },
            { zh: '（空）', en: '(empty)', mono: true },
            { zh: '对象存储 Access Key ID', en: 'Object storage Access Key ID' },
          ],
          [
            { zh: 'STRIBE_S3_SECRET_ACCESS_KEY', en: 'STRIBE_S3_SECRET_ACCESS_KEY', mono: true },
            { zh: '（空）', en: '(empty)', mono: true },
            { zh: '对象存储 Secret Access Key', en: 'Object storage Secret Access Key' },
          ],
          [
            { zh: 'STRIBE_S3_KEY_PREFIX', en: 'STRIBE_S3_KEY_PREFIX', mono: true },
            { zh: 'stribe/', en: 'stribe/', mono: true },
            { zh: '对象键前缀，便于共享存储桶做目录隔离', en: 'Object key prefix for clean namespace isolation inside shared buckets' },
          ],
          [
            { zh: 'STRIBE_S3_URL_STYLE', en: 'STRIBE_S3_URL_STYLE', mono: true },
            { zh: 'virtual-host', en: 'virtual-host', mono: true },
            { zh: '"virtual-host"（OSS/COS/AWS）或 "path"（MinIO/R2）', en: '"virtual-host" (OSS/COS/AWS S3) or "path" (MinIO/R2)' },
          ],
          [
            { zh: 'STRIBE_S3_PUBLIC_BASE_URL', en: 'STRIBE_S3_PUBLIC_BASE_URL', mono: true },
            { zh: '（空）', en: '(empty)', mono: true },
            { zh: '可选自定义 CDN / 公共下载域名覆盖', en: 'Optional custom CDN or public domain override for direct downloads' },
          ],
          [
            { zh: 'STRIBE_STORAGE_DOWNLOAD_MODE', en: 'STRIBE_STORAGE_DOWNLOAD_MODE', mono: true },
            { zh: 'proxy', en: 'proxy', mono: true },
            {
              zh: '"proxy"（经 Stribe 流式代理，适配私有桶）或 "presign"（302 预签名直链；HarmonyOS OTA 自动强制同源代理）',
              en: '"proxy" (streams via Stribe for private buckets) or "presign" (302 SigV4 URL; HarmonyOS OTA always uses same-origin proxy)',
            },
          ],
          [
            { zh: 'STRIBE_S3_PRESIGN_TTL_SECS', en: 'STRIBE_S3_PRESIGN_TTL_SECS', mono: true },
            { zh: '3600', en: '3600', mono: true },
            { zh: '预签名下载链接有效期（秒）', en: 'Presigned download URL expiration in seconds' },
          ],
        ],
      },
      { type: 'h2', id: 'security-vars', zh: '安全、初始化与日志', en: 'Security, Bootstrap & Logging' },
      {
        type: 'table',
        captionZh: '安全、管理员初始化与日志环境变量',
        captionEn: 'Security, bootstrap, and logging environment variables',
        headers: [
          { zh: '变量名', en: 'Variable' },
          { zh: '默认值', en: 'Default' },
          { zh: '说明', en: 'Description' },
        ],
        rows: [
          [
            { zh: 'STRIBE_COOKIE_SECURE', en: 'STRIBE_COOKIE_SECURE', mono: true },
            { zh: 'false', en: 'false', mono: true },
            { zh: 'HTTPS 生产环境建议设为 true，为会话 Cookie 启用 Secure 属性', en: 'Set true behind HTTPS to mark the stribe_session cookie Secure' },
          ],
          [
            { zh: 'STRIBE_ALLOWED_ORIGINS', en: 'STRIBE_ALLOWED_ORIGINS', mono: true },
            { zh: '（默认 STRIBE_PUBLIC_URL）', en: '(defaults to STRIBE_PUBLIC_URL)', mono: true },
            { zh: '逗号分隔的 CORS 与 CSRF Origin 白名单', en: 'Comma-separated CORS and CSRF Origin allowlist' },
          ],
          [
            { zh: 'STRIBE_MAX_UPLOAD_MB', en: 'STRIBE_MAX_UPLOAD_MB', mono: true },
            { zh: '512', en: '512', mono: true },
            { zh: '单次上传包体积上限（MB），流式写入临时文件以控内存', en: 'Maximum artifact upload size in MB (streamed to temp file)' },
          ],
          [
            { zh: 'STRIBE_ADMIN_USERNAME', en: 'STRIBE_ADMIN_USERNAME', mono: true },
            { zh: '（空）', en: '(empty)', mono: true },
            { zh: '可选首次自动建管理员用户名（留空则走 Web 引导页）', en: 'Optional initial admin username when database has no users' },
          ],
          [
            { zh: 'STRIBE_ADMIN_PASSWORD', en: 'STRIBE_ADMIN_PASSWORD', mono: true },
            { zh: '（空）', en: '(empty)', mono: true },
            { zh: '可选首次自动建管理员明文密码（启动后立即 Argon2id 哈希）', en: 'Optional initial admin password (hashed with Argon2id on bootstrap)' },
          ],
          [
            { zh: 'STRIBE_ADMIN_EMAIL', en: 'STRIBE_ADMIN_EMAIL', mono: true },
            { zh: '（空）', en: '(empty)', mono: true },
            { zh: '可选首次管理员邮箱', en: 'Optional initial admin email' },
          ],
          [
            { zh: 'RUST_LOG', en: 'RUST_LOG', mono: true },
            { zh: 'info,stribe_server=info,stribe_core=info', en: 'info,stribe_server=info,stribe_core=info', mono: true },
            { zh: 'tracing-subscriber 结构化日志过滤指令', en: 'tracing-subscriber log filter directive' },
          ],
        ],
      },
    ],
  },
  {
    slug: 'storage',
    navLabelZh: 'S3 / OSS / COS / MinIO 存储',
    navLabelEn: 'S3 / OSS / COS / MinIO Setup',
    titleZh: '对象存储与流式交付架构',
    titleEn: 'S3, Aliyun OSS, Tencent COS & MinIO Setup',
    summaryZh:
      'stribe-storage 内置纯 Rust AWS Signature Version 4 客户端，无需沉重 SDK 即可直连阿里云 OSS、腾讯云 COS、MinIO、Cloudflare R2 与 AWS S3，并全程零整包内存驻留。',
    summaryEn:
      'stribe-storage implements an RFC-compliant AWS Signature Version 4 client over reqwest (rustls), supporting Aliyun OSS, Tencent COS, MinIO, Cloudflare R2, and AWS S3 with streaming I/O.',
    blocks: [
      { type: 'h2', id: 'url-styles', zh: 'Virtual-Host 与 Path 寻址差异', en: 'Virtual-Host vs Path URL Style' },
      {
        type: 'p',
        zh: '不同云厂商对 S3 请求 Host 头与路径拼接有严格约束。Stribe 通过 STRIBE_S3_URL_STYLE 显式切换，避免签名不匹配：',
        en: 'Object storage providers differ strictly on bucket addressing. Set STRIBE_S3_URL_STYLE explicitly so canonical SigV4 signing matches your provider:',
      },
      {
        type: 'table',
        captionZh: '常见对象存储推荐配置矩阵',
        captionEn: 'Recommended configuration matrix for S3-compatible providers',
        headers: [
          { zh: '对象存储', en: 'Provider' },
          { zh: 'URL Style', en: 'URL Style' },
          { zh: 'Endpoint 示例', en: 'Endpoint Example' },
          { zh: 'Region 示例', en: 'Region Example' },
        ],
        rows: [
          [
            { zh: '阿里云 OSS', en: 'Aliyun OSS' },
            { zh: 'virtual-host', en: 'virtual-host', mono: true },
            { zh: 'https://oss-cn-shanghai.aliyuncs.com', en: 'https://oss-cn-shanghai.aliyuncs.com', mono: true },
            { zh: 'cn-shanghai', en: 'cn-shanghai', mono: true },
          ],
          [
            { zh: '腾讯云 COS', en: 'Tencent COS' },
            { zh: 'virtual-host', en: 'virtual-host', mono: true },
            { zh: 'https://cos.ap-shanghai.myqcloud.com', en: 'https://cos.ap-shanghai.myqcloud.com', mono: true },
            { zh: 'ap-shanghai', en: 'ap-shanghai', mono: true },
          ],
          [
            { zh: 'MinIO 自建', en: 'MinIO' },
            { zh: 'path', en: 'path', mono: true },
            { zh: 'http://minio:9000', en: 'http://minio:9000', mono: true },
            { zh: 'us-east-1', en: 'us-east-1', mono: true },
          ],
          [
            { zh: 'Cloudflare R2', en: 'Cloudflare R2' },
            { zh: 'path', en: 'path', mono: true },
            { zh: 'https://<account>.r2.cloudflarestorage.com', en: 'https://<account>.r2.cloudflarestorage.com', mono: true },
            { zh: 'auto', en: 'auto', mono: true },
          ],
          [
            { zh: 'AWS S3', en: 'AWS S3' },
            { zh: 'virtual-host', en: 'virtual-host', mono: true },
            { zh: 'https://s3.ap-northeast-1.amazonaws.com', en: 'https://s3.ap-northeast-1.amazonaws.com', mono: true },
            { zh: 'ap-northeast-1', en: 'ap-northeast-1', mono: true },
          ],
        ],
      },
      { type: 'h2', id: 'proxy-vs-presign', zh: 'Proxy 代理 vs Presign 预签名下载', en: 'Proxy vs Presign Download Delivery' },
      {
        type: 'list',
        items: [
          {
            zh: 'STRIBE_STORAGE_DOWNLOAD_MODE=proxy：GET /dl/:release_id/package 通过 tokio ReaderStream 边读边转发，对象存储 Bucket 可保持完全私有且无需对外网开放。',
            en: 'proxy: GET /dl/:release_id/package streams bytes directly from S3 to the client. Buckets can remain strictly private inside an intranet VPC.',
          },
          {
            zh: 'STRIBE_STORAGE_DOWNLOAD_MODE=presign：对 Android .apk 与 iOS .ipa 返回带 response-content-disposition 的 302 SigV4 临时预签名链接，将大文件出口带宽卸载至 OSS/COS/CDN。',
            en: 'presign: Returns a 302 redirect to a SigV4 presigned URL (with response-content-disposition) for Android & iOS binaries, offloading bandwidth to OSS/COS/CDN.',
          },
          {
            zh: 'HarmonyOS 自动同源保护：由于 HarmonyOS NEXT 企业 OTA 要求 manifest.json5 中的 packageUrl 与 deployDomain 同源，无论全局是否开启 presign，HarmonyOS 清单始终指向同源 /dl/:release_id/package。',
            en: 'HarmonyOS Same-Origin Guarantee: Because HarmonyOS NEXT enterprise OTA requires packageUrl to share the deployDomain origin, Stribe always serves HarmonyOS manifests via same-origin /dl/:release_id/package even when presign is enabled globally.',
          },
        ],
      },
      { type: 'h2', id: 'zero-oom', zh: '零内存膨胀上传管线', en: 'Zero-OOM Streaming Upload Pipeline' },
      {
        type: 'p',
        zh: '当客户端上传数百 MB 的安装包时，Axum Multipart 流分片落盘至临时文件并同步计算 SHA-256；stribe-parser 直接按 ZIP 索引读取清单与图标字节；stribe-storage 通过 tokio::fs::File + ReaderStream 与 x-amz-content-sha256: UNSIGNED-PAYLOAD 流式 PUT 至对象存储，完成后自动清理临时文件。',
        en: 'Large multipart uploads stream straight to a temp file while computing SHA-256 incrementally. stribe-parser reads only targeted ZIP entries from disk, and stribe-storage streams the temp file via tokio ReaderStream with x-amz-content-sha256: UNSIGNED-PAYLOAD before removing it.',
      },
    ],
  },
  {
    slug: 'ota',
    navLabelZh: 'iOS 与 HarmonyOS HTTPS OTA',
    navLabelEn: 'iOS & HarmonyOS HTTPS OTA',
    titleZh: '三端解析与 HTTPS OTA 分发指南',
    titleEn: 'Android, iOS & HarmonyOS NEXT HTTPS OTA Guide',
    summaryZh:
      '单一 App 下同时托管 Android、iOS 与 HarmonyOS 构建，访问同一个 /d/{slug} 下载地址即可自动识别终端系统、引导微信/钉钉/飞书内置浏览器跳转并触发原生 OTA 安装。',
    summaryEn:
      'Host Android, iOS, and HarmonyOS NEXT builds side by side under one App and one /d/{slug} URL, with OS detection, in-app WebView guidance, and native OTA manifest generation.',
    blocks: [
      { type: 'h2', id: 'ios-ota', zh: 'iOS 企业与 Ad-Hoc OTA（itms-services://）', en: 'iOS Enterprise & Ad-Hoc OTA (itms-services://)' },
      {
        type: 'p',
        zh: '上传 .ipa 后，stribe-parser 自动读取 Payload/*.app/Info.plist 与 embedded.mobileprovision（解析 CMS 签名容器中的 XML plist），提取 TeamName、ExpirationDate、ProvisionedDevices 列表与签名类型（enterprise / ad_hoc / development / app_store），并将 Apple 私有 CgBI 压缩 PNG 图标还原为标准 RGBA PNG。',
        en: 'On .ipa upload, stribe-parser extracts Payload/*.app/Info.plist and slices the XML plist inside embedded.mobileprovision to derive profile_type (enterprise, ad_hoc, development, app_store), TeamName, expiry, and provisioned devices, while un-crushing Apple CgBI PNG icons to standard RGBA PNG.',
      },
      {
        type: 'code',
        label: 'GET /ota/ios/:release_id/manifest.plist',
        language: 'xml',
        code: SAMPLE_IOS_MANIFEST_PLIST,
      },
      {
        type: 'list',
        items: [
          {
            zh: 'iOS Safari 安装链接格式：itms-services://?action=download-manifest&url=<URL编码后的 manifest.plist 地址>。',
            en: 'iOS Safari install URL: itms-services://?action=download-manifest&url=<URL-encoded manifest.plist URL>.',
          },
          {
            zh: '证书要求：manifest.plist 与 .ipa 下载域名均须具备 iOS 设备信任的有效 HTTPS TLS 证书（公信 CA 或已信任企业根证书）。',
            en: 'TLS requirement: Both manifest.plist and the .ipa download endpoint must present a valid HTTPS certificate trusted by iOS.',
          },
        ],
      },
      { type: 'h2', id: 'harmony-ota', zh: 'HarmonyOS NEXT 企业 OTA（manifest.json5）', en: 'HarmonyOS NEXT Enterprise OTA (manifest.json5)' },
      {
        type: 'p',
        zh: '上传 .hap 或 .app 后，stribe-parser 使用 json5 解析 module.json / module.json5 与 pack.info，提取 bundleName、versionName、versionCode、minCompatibleVersionCode、module.name/type、deviceTypes 及 resources/base/media/ 图标，并在 /ota/harmony/:release_id/manifest.json5 输出规范的企业分发清单：',
        en: 'On .hap or .app upload, stribe-parser parses module.json / module.json5 and pack.info to extract bundleName, versionName, versionCode, minCompatibleVersionCode, module metadata, deviceTypes, and media icons, serving a spec-compliant enterprise manifest at /ota/harmony/:release_id/manifest.json5:',
      },
      {
        type: 'code',
        label: 'GET /ota/harmony/:release_id/manifest.json5',
        language: 'json',
        code: SAMPLE_HARMONY_MANIFEST_JSON5,
      },
      {
        type: 'list',
        items: [
          {
            zh: '安装唤起协议：store://enterprise/manifest?url=<URL编码后的 manifest.json5 地址>。',
            en: 'Install URI scheme: store://enterprise/manifest?url=<URL-encoded manifest.json5 URL>.',
          },
          {
            zh: '同源约束：deployDomain 自动从 STRIBE_PUBLIC_URL 提取主机名，packageUrl 自动走同源 /dl/:release_id/package 代理流并附带实时 SHA-256 packageHash。',
            en: 'Same-origin enforcement: deployDomain is derived from STRIBE_PUBLIC_URL and packageUrl always points to same-origin /dl/:release_id/package with the exact SHA-256 packageHash.',
          },
        ],
      },
      { type: 'h2', id: 'android-webview', zh: 'Android 解析与微信/钉钉/飞书内置浏览器引导', en: 'Android AXML Parsing & In-App WebView Guidance' },
      {
        type: 'p',
        zh: 'Android .apk 直接通过纯 Rust 解析二进制 AndroidManifest.xml（支持 UTF-8 与 UTF-16LE 字符串池与资源映射）并扫描 lib/<abi>/ 目录提取 CPU 架构列表。公开下载页 /d/:slug（支持 ?channel=&platform=&release= 参数筛选）会自动检测 WeChat、DingTalk、Feishu 与 QQ WebView，提示测试人员点击右上角菜单使用系统浏览器或 Safari 打开。',
        en: 'Android .apk packages are parsed in pure Rust via binary AndroidManifest.xml (UTF-8 & UTF-16LE string pools) plus lib/<abi>/ ABI scanning. Public download pages (/d/:slug, with optional ?channel=&platform=&release= filters) detect WeChat, DingTalk, Feishu, and QQ WebViews and display clear instructions to open in Safari or the system browser.',
      },
    ],
  },
  {
    slug: 'api',
    navLabelZh: 'REST API v1 与 CI/CD 集成',
    navLabelEn: 'REST API v1 & CI/CD',
    titleZh: 'REST API v1 与 CI/CD 集成',
    titleEn: 'REST API v1 & CI/CD Integration',
    summaryZh:
      '所有控制台能力均通过带作用域 Bearer Token（stb_...）暴露为结构化 REST API v1，提供完整 OpenAPI 3.1 描述与统一错误信封。',
    summaryEn:
      'Every console capability is exposed over REST API v1 with scoped Bearer tokens (stb_...), consistent error envelopes, and an OpenAPI 3.1 schema at /api/v1/openapi.json.',
    blocks: [
      { type: 'h2', id: 'error-envelope', zh: '统一错误响应格式', en: 'Standard Error Envelope' },
      {
        type: 'p',
        zh: '所有非 2xx JSON 响应均遵循统一结构，同时面向研发工程师与 AI Agent 返回可执行的修复提示（hint）：',
        en: 'All non-2xx JSON responses follow a single envelope carrying both machine-readable codes and remediation hints:',
      },
      {
        type: 'code',
        label: 'HTTP 403 / 400 / 404',
        language: 'json',
        code: `{
  "error": {
    "code": "INSUFFICIENT_SCOPE",
    "message": "API token lacks required scope 'releases:write'.",
    "hint": "Create or use an API token granted the 'releases:write' or 'admin' scope."
  }
}`,
      },
      { type: 'h2', id: 'endpoints', zh: '核心 REST 端点速览', en: 'Core REST Endpoints' },
      {
        type: 'table',
        captionZh: 'Stribe REST API v1 核心端点目录',
        captionEn: 'Stribe REST API v1 core endpoints',
        headers: [
          { zh: '方法与路径', en: 'Method & Path' },
          { zh: '用途与载荷', en: 'Purpose & Payload' },
        ],
        rows: [
          [
            { zh: 'GET /api/v1/auth/status', en: 'GET /api/v1/auth/status', mono: true },
            { zh: '返回 needs_setup、public_url、storage_backend、version', en: 'Returns needs_setup, public_url, storage_backend, version' },
          ],
          [
            { zh: 'POST /api/v1/auth/login', en: 'POST /api/v1/auth/login', mono: true },
            { zh: '账密登录并签发 HttpOnly stribe_session Cookie', en: 'Password login issuing HttpOnly stribe_session cookie' },
          ],
          [
            { zh: 'GET/POST /api/v1/tokens', en: 'GET/POST /api/v1/tokens', mono: true },
            { zh: '管理带作用域与可选 app_ids 限制的 API Token（创建时一次性返回明文）', en: 'Manage scoped API tokens with optional app_ids allowlist' },
          ],
          [
            { zh: 'GET/POST /api/v1/apps', en: 'GET/POST /api/v1/apps', mono: true },
            { zh: '列出可访问应用或创建新应用（自动建默认 release / beta 渠道）', en: 'List accessible apps or create an app with default release & beta channels' },
          ],
          [
            { zh: 'POST /api/v1/apps/:slug/releases', en: 'POST /api/v1/apps/:slug/releases', mono: true },
            { zh: 'multipart/form-data 上传（file, channel?, platform?, changelog?），返回 release 与 install_urls', en: 'Upload build via multipart/form-data; returns parsed release & install_urls' },
          ],
          [
            { zh: 'GET /api/v1/apps/:slug/releases', en: 'GET /api/v1/apps/:slug/releases', mono: true },
            { zh: '按 channel、platform、include_disabled、limit、offset 检索永久历史版本', en: 'Query permanent release history with channel & platform filters' },
          ],
          [
            { zh: 'PATCH/DELETE /api/v1/releases/:id', en: 'PATCH/DELETE /api/v1/releases/:id', mono: true },
            { zh: '编辑更新日志、启停构建或删除构建并清理对象存储', en: 'Edit changelog, toggle enabled flag, or delete artifact' },
          ],
          [
            { zh: 'GET /api/v1/public/apps/:slug', en: 'GET /api/v1/public/apps/:slug', mono: true },
            { zh: '公开下载页数据，支持可选 ?channel=&platform=&release= 筛选', en: 'Public download payload supporting optional ?channel=&platform=&release= filters' },
          ],
          [
            { zh: 'GET /api/v1/openapi.json', en: 'GET /api/v1/openapi.json', mono: true },
            { zh: '实时 OpenAPI 3.1.0 机器可读规范', en: 'Live OpenAPI 3.1.0 specification' },
          ],
        ],
      },
      { type: 'h2', id: 'ci-curl', zh: 'curl 与 GitHub Actions 集成', en: 'curl & GitHub Actions Integration' },
      {
        type: 'code',
        label: '.github/workflows/distribute.yml',
        language: 'yaml',
        code: `- name: Upload build to Stribe
  env:
    STRIBE_URL: \${{ secrets.STRIBE_URL }}
    STRIBE_API_TOKEN: \${{ secrets.STRIBE_API_TOKEN }}
  run: |
    curl -fsSL -X POST "\${STRIBE_URL}/api/v1/apps/acme/releases" \\
      -H "Authorization: Bearer \${STRIBE_API_TOKEN}" \\
      -F "file=@app/build/outputs/apk/release/app-release.apk" \\
      -F "channel=beta" \\
      -F "changelog=Commit \${GITHUB_SHA::7}: \${{ github.event.head_commit.message }}"`,
      },
      { type: 'h2', id: 'fastlane', zh: 'Fastlane 发布接入示例', en: 'Fastlane Lane Example' },
      {
        type: 'code',
        label: 'Fastfile',
        language: 'ruby',
        code: `lane :distribute_internal do
  ipa_path = lane_context[SharedValues::IPA_OUTPUT_PATH]
  sh(
    "curl", "-fsSL", "-X", "POST",
    "#{ENV.fetch('STRIBE_URL')}/api/v1/apps/acme/releases",
    "-H", "Authorization: Bearer #{ENV.fetch('STRIBE_API_TOKEN')}",
    "-F", "file=@#{ipa_path}",
    "-F", "channel=beta",
    "-F", "changelog=#{last_git_commit[:message]}"
  )
end`,
      },
    ],
  },
  {
    slug: 'mcp',
    navLabelZh: 'MCP Server 与 AI Agent',
    navLabelEn: 'MCP Server & AI Agents',
    titleZh: 'MCP Server 与 AI Agent 集成指南',
    titleEn: 'MCP Server & AI Agent Guide',
    summaryZh:
      'stribe-mcp 原生实现 Model Context Protocol（JSON-RPC 2.0，协议版本 2025-03-26 / 2024-11-05），支持 Streamable HTTP（POST /mcp）与 stdio（stribe mcp），让 Cursor、Claude Desktop 与 Codex 直接查询构建、生成安装链接并整理发版通告。',
    summaryEn:
      'stribe-mcp implements the Model Context Protocol over Streamable HTTP (POST /mcp) and stdio (stribe mcp), letting Cursor, Claude Desktop, and Codex inspect releases, fetch install URLs, and draft QA release messages securely.',
    blocks: [
      { type: 'h2', id: 'mcp-config', zh: '客户端配置（Cursor / Claude / Codex）', en: 'Client Configuration (Cursor / Claude / Codex)' },
      {
        type: 'p',
        zh: '在 Stribe 控制台的「API Tokens」页面创建一个包含 mcp 以及所需业务权限（如 apps:read、releases:read）的 Token，并填入客户端 MCP 配置：',
        en: 'Create a scoped API token in Stribe Console with the mcp scope plus the exact data scopes needed (e.g. apps:read, releases:read), then add it to your AI client:',
      },
      {
        type: 'code',
        label: 'mcp.json',
        language: 'json',
        code: MCP_CLIENT_CONFIG_JSON,
      },
      { type: 'h2', id: 'mcp-tools', zh: '12 个内置 MCP 工具', en: 'All 12 Built-in MCP Tools' },
      {
        type: 'table',
        captionZh: 'Stribe 12 个 MCP 工具完整清单',
        captionEn: 'Complete list of 12 Stribe MCP tools',
        headers: [
          { zh: '工具名称', en: 'Tool Name' },
          { zh: '所需 Scope', en: 'Required Scope' },
          { zh: '功能说明', en: 'Capability' },
        ],
        rows: MCP_TOOLS_LIST.map((tool) => [
          { zh: tool.name, en: tool.name, mono: true },
          { zh: `mcp + ${tool.scope}`, en: `mcp + ${tool.scope}`, mono: true },
          { zh: tool.desc.zh, en: tool.desc.en },
        ]),
      },
      { type: 'h2', id: 'mcp-resources', zh: 'MCP Resources 与 Prompts', en: 'MCP Resources & Prompts' },
      {
        type: 'table',
        captionZh: 'Stribe MCP 资源与提示词模板',
        captionEn: 'Stribe MCP resources and prompts',
        headers: [
          { zh: '类型与标识', en: 'Kind & Identifier' },
          { zh: '说明', en: 'Description' },
        ],
        rows: [
          [
            { zh: 'Resource: stribe://overview', en: 'Resource: stribe://overview', mono: true },
            { zh: '当前实例概览统计与三端最新构建快照', en: 'Live platform totals and recent tri-platform release feed' },
          ],
          [
            { zh: 'Resource: stribe://apps', en: 'Resource: stribe://apps', mono: true },
            { zh: '当前凭证有权访问的全部应用清单与 /d/{slug} 下载页', en: 'Index of all accessible apps and /d/{slug} download URLs' },
          ],
          [
            { zh: 'Resource Template: stribe://apps/{slug}', en: 'Resource Template: stribe://apps/{slug}', mono: true },
            { zh: '按 slug 读取指定应用详情、渠道与最新构建', en: 'Detailed view of a specific app, channels, and latest builds' },
          ],
          [
            { zh: 'Prompt: release_notes_summary', en: 'Prompt: release_notes_summary', mono: true },
            { zh: '按应用与渠道汇总最新构建变更说明', en: 'Structured release notes summary across target platforms' },
          ],
          [
            { zh: 'Prompt: qa_distribution_message', en: 'Prompt: qa_distribution_message', mono: true },
            { zh: '生成可直接发往飞书/钉钉/企微群的测试分发通知', en: 'Ready-to-post QA distribution announcement with install links' },
          ],
        ],
      },
      { type: 'h2', id: 'llms-txt', zh: '/llms.txt 与 OpenAPI 发现', en: '/llms.txt & OpenAPI Discovery' },
      {
        type: 'p',
        zh: '除了 MCP 端点外，每个 Stribe 实例均自动在 GET /llms.txt 提供面向 Agent 的平台摘要与快捷调用说明，并在 GET /api/v1/openapi.json 提供 OpenAPI 3.1.0 规范文档。',
        en: 'Alongside POST /mcp, every Stribe instance publishes an agent-friendly summary at GET /llms.txt and an OpenAPI 3.1.0 schema at GET /api/v1/openapi.json.',
      },
    ],
  },
  {
    slug: 'security',
    navLabelZh: '安全架构与 RBAC 权限模型',
    navLabelEn: 'Security & RBAC Model',
    titleZh: '安全架构与 RBAC 权限模型',
    titleEn: 'Security & RBAC Model',
    summaryZh:
      'Stribe 采用不透明会话令牌、Argon2id 密码哈希、集中式 Policy 鉴权引擎与最小权限 API Token，无需外部 IdP 即可安全运行在公司内网或混合云环境。',
    summaryEn:
      'Stribe pairs Argon2id password hashing, opaque SHA-256 hashed sessions, CSRF origin validation, a centralized RBAC Policy engine, and app-restricted API tokens.',
    blocks: [
      { type: 'h2', id: 'sessions-crypto', zh: '认证机制与密码学基线', en: 'Authentication & Cryptography' },
      {
        type: 'list',
        items: [
          {
            zh: 'Argon2id 密码哈希：所有用户密码与应用下载密码均以 Argon2id 存储，永不明文落盘或出现在序列化输出中。',
            en: 'Argon2id Hashing: User passwords and app download passwords are stored strictly as Argon2id hashes.',
          },
          {
            zh: '不透明会话 Cookie（stbs_...）：登录签发 HttpOnly; SameSite=Lax Cookie（Path 自动适配根路径 / 或二级目录前缀），数据库仅存 SHA-256 哈希，支持 24 小时滑动续期或 30 天「记住我」，并可在账户页随时吊销单个会话。',
            en: 'Opaque Sessions (stbs_...): Issued via HttpOnly; SameSite=Lax cookies (Path scoped to / or configured subpath) with SHA-256 hashes stored in SQLite (24h sliding or 30d remember-me) and instant per-session revocation.',
          },
          {
            zh: 'CSRF 源校验：浏览器发起的所有状态变更请求均校验 Origin / Sec-Fetch-Site 是否匹配 STRIBE_ALLOWED_ORIGINS（默认 STRIBE_PUBLIC_URL）。',
            en: 'CSRF Origin Enforcement: Every state-changing browser request verifies Origin / Sec-Fetch-Site against STRIBE_ALLOWED_ORIGINS.',
          },
        ],
      },
      { type: 'h2', id: 'rbac', zh: '全局角色与应用级 RBAC', en: 'Global & Per-App RBAC' },
      {
        type: 'table',
        captionZh: '全局角色与单应用成员角色权限对照',
        captionEn: 'Global and per-app role capability matrix',
        headers: [
          { zh: '层级与角色', en: 'Level & Role' },
          { zh: '权限范围', en: 'Authorized Actions' },
        ],
        rows: [
          [
            { zh: 'Global: admin', en: 'Global: admin', mono: true },
            { zh: '管理全部用户、所有应用、成员与系统设置', en: 'Full access to users, all apps, memberships, and platform operations' },
          ],
          [
            { zh: 'Global: maintainer', en: 'Global: maintainer', mono: true },
            { zh: '可创建新应用并管理自己创建或被授权的应用版本与渠道', en: 'Can create apps and manage builds and channels on owned or assigned apps' },
          ],
          [
            { zh: 'Global: viewer', en: 'Global: viewer', mono: true },
            { zh: '仅能访问被显式分配为成员的应用，不能新建应用', en: 'Read-only access to apps where explicitly assigned as member' },
          ],
          [
            { zh: 'App: owner', en: 'App: owner', mono: true },
            { zh: '管理该应用设置、渠道、版本以及增删应用成员', en: 'Manage app settings, channels, releases, and app members' },
          ],
          [
            { zh: 'App: maintainer', en: 'App: maintainer', mono: true },
            { zh: '上传/编辑/删除版本与管理渠道，不可修改成员权限', en: 'Upload/manage releases and channels; cannot edit members' },
          ],
          [
            { zh: 'App: viewer', en: 'App: viewer', mono: true },
            { zh: '查看应用与历史构建、获取下载链接', en: 'Inspect app metadata, release history, and download URLs' },
          ],
        ],
      },
      { type: 'h2', id: 'token-scopes', zh: 'Scoped API Token（stb_...）', en: 'Scoped Personal Access Tokens (stb_...)' },
      {
        type: 'p',
        zh: 'API Token 仅在创建瞬间返回一次明文，服务端仅保存 12 字符前缀与 SHA-256 哈希。除了 6 种细粒度权限外，还可通过 app_ids 将 CI/CD 凭证锁定到指定的一或多个应用。',
        en: 'Personal Access Tokens reveal plaintext once on creation; only the 12-char prefix and SHA-256 hash persist in SQLite. Tokens enforce both explicit scopes and an optional app_ids allowlist.',
      },
      {
        type: 'table',
        captionZh: 'API Token 6 项细粒度作用域',
        captionEn: 'Six fine-grained API token scopes',
        headers: [
          { zh: 'Scope', en: 'Scope' },
          { zh: '典型使用场景', en: 'Typical Usage' },
        ],
        rows: [
          [
            { zh: 'apps:read', en: 'apps:read', mono: true },
            { zh: '读取应用与渠道清单', en: 'Read apps and channels' },
          ],
          [
            { zh: 'apps:write', en: 'apps:write', mono: true },
            { zh: '创建或修改应用与渠道配置', en: 'Create or modify apps and channels' },
          ],
          [
            { zh: 'releases:read', en: 'releases:read', mono: true },
            { zh: '检索构建历史与获取 OTA 安装链接', en: 'List releases and retrieve OTA install URLs' },
          ],
          [
            { zh: 'releases:write', en: 'releases:write', mono: true },
            { zh: 'CI/CD 流水线上传安装包、修改日志或删除构建', en: 'CI/CD package uploads, changelog updates, and deletion' },
          ],
          [
            { zh: 'mcp', en: 'mcp', mono: true },
            { zh: '授权访问 POST /mcp（须与对应读/写 Scope 组合生效）', en: 'Allow calling POST /mcp (combined with required data scopes)' },
          ],
          [
            { zh: 'admin', en: 'admin', mono: true },
            { zh: '管理员级别全权限（仅限 admin 全局角色用户有效）', en: 'Full administrative access (requires user global role = admin)' },
          ],
        ],
      },
      { type: 'h2', id: 'visibility', zh: '下载页可见性与密码保护', en: 'Download Visibility & Password Unlock' },
      {
        type: 'p',
        zh: '每个应用可独立配置 public_link（持链接可下载）、password（输入独立下载密码通过 POST /api/v1/public/unlock 解锁）或 private（仅已登录且有权限的内部成员可下载）。',
        en: 'Each app selects public_link (open to link holders), password (unlocked via POST /api/v1/public/unlock), or private (signed-in authorized members only).',
      },
    ],
  },
];

export function getDocPage(slug: DocSlug): DocPageData {
  return DOC_PAGES.find((p) => p.slug === slug) ?? DOC_PAGES[0];
}

export function getDocHeadings(page: DocPageData): DocHeading[] {
  return page.blocks
    .filter((b): b is Extract<DocBlock, { type: 'h2' }> => b.type === 'h2')
    .map((b) => ({ id: b.id, zh: b.zh, en: b.en }));
}

# Stribe Website & Documentation

Official product website and documentation hub for **[Stribe](https://github.com/coinine/stribe)** — an internal self-hosted App Distribution Platform built in Rust for Android (`.apk`), iOS (`.ipa`), and HarmonyOS NEXT (`.hap`).

- **Live site (GitHub Pages)**: `https://coinine.github.io/stribe-web/`
- **Core server repository**: `https://github.com/coinine/stribe`
- **License**: Apache License 2.0

## Architecture & Principles

- **Zero External CDN Dependencies**: Self-hosted `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono`, inline geometric SVG iconography, and zero third-party script or font CDNs so pages load fast both in mainland China and globally.
- **Bilingual Documentation**: Built-in Simplified Chinese (`zh-CN`, default) and English (`en-US`) switcher covering Quickstart, Environment Variables, S3 / OSS / COS / MinIO / R2 storage, iOS & HarmonyOS NEXT HTTPS OTA, REST API v1 & CI/CD, MCP Server & AI Agents, and Security / RBAC.
- **Native Web Standards**: CSS `light-dark()` + `<meta name="color-scheme">` theme architecture with FOUC prevention, container-query responsive tables, native popover navigation, and accessible keyboard tablists.

## Local Development

Requires Node.js 22+ and pnpm 10+.

```bash
pnpm install
pnpm run dev
```

## Typecheck & Production Build

```bash
pnpm run typecheck
pnpm run build
```

The build script compiles TypeScript, bundles static assets into `dist/`, and copies `dist/index.html` to `dist/404.html` so deep documentation URLs work seamlessly on GitHub Pages and custom domains.

## GitHub Pages Deployment

Pushes to `main` automatically trigger `.github/workflows/deploy.yml`, which builds with `VITE_BASE_PATH=/stribe-web/` and deploys via `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages`.

To publish under a custom domain at the root path (`/`), set `VITE_BASE_PATH=/` in the workflow environment or repository variables and configure your custom domain in GitHub Pages settings.

## License

Copyright 2026 Coinine. Licensed under the [Apache License, Version 2.0](LICENSE). See [NOTICE](NOTICE) for attribution details.

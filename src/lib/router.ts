import { useCallback, useEffect, useState } from 'react';

export type DocSlug = 'quickstart' | 'env' | 'storage' | 'ota' | 'api' | 'mcp' | 'security';

export const DOC_SLUGS: readonly DocSlug[] = [
  'quickstart',
  'env',
  'storage',
  'ota',
  'api',
  'mcp',
  'security',
] as const;

export type AppRoute =
  | { page: 'home'; anchor?: string }
  | { page: 'docs'; slug: DocSlug; anchor?: string };

function isDocSlug(value: string): value is DocSlug {
  return (DOC_SLUGS as readonly string[]).includes(value);
}

function parseRouteFromLocation(): AppRoute {
  const rawHash = window.location.hash.replace(/^#/, '');

  if (rawHash.startsWith('/docs')) {
    const [pathPart, anchor] = rawHash.split('#');
    const segments = pathPart.split('/').filter(Boolean);
    const maybeSlug = segments[1] ?? 'quickstart';
    return {
      page: 'docs',
      slug: isDocSlug(maybeSlug) ? maybeSlug : 'quickstart',
      anchor,
    };
  }

  if (rawHash && !rawHash.startsWith('/')) {
    return { page: 'home', anchor: rawHash };
  }

  // Support direct deep URLs via GitHub Pages 404.html fallback (e.g. /stribe-web/docs/mcp)
  const pathMatch = window.location.pathname.match(/\/docs(?:\/([a-z0-9-]+))?\/?$/i);
  if (pathMatch) {
    const maybeSlug = pathMatch[1] ?? 'quickstart';
    return {
      page: 'docs',
      slug: isDocSlug(maybeSlug) ? maybeSlug : 'quickstart',
    };
  }

  return { page: 'home' };
}

export function routeHref(route: AppRoute): string {
  if (route.page === 'docs') {
    return route.anchor ? `#/docs/${route.slug}#${route.anchor}` : `#/docs/${route.slug}`;
  }
  return route.anchor ? `#${route.anchor}` : '#/';
}

export function useRouter() {
  const [route, setRoute] = useState<AppRoute>(parseRouteFromLocation);

  useEffect(() => {
    const sync = () => setRoute(parseRouteFromLocation());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  useEffect(() => {
    if (route.anchor) {
      const target = document.getElementById(route.anchor);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route]);

  const navigate = useCallback((next: AppRoute) => {
    const nextHash = routeHref(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(next);
      if (next.anchor) {
        document.getElementById(next.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
  }, []);

  return { route, navigate };
}

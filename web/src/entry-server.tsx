import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { canonicalFor } from './site/config';
import { pageByKey, schemasFor } from './site/seo';
import type { PageKey } from './site/seo';

export const render = (url: string) => {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '');
  return renderToString(
    <StaticRouter location={url} basename={basename}>
      <App />
    </StaticRouter>
  );
};

interface HeadOverrides {
  title?: string;
  description?: string;
  noindex?: boolean;
  schemas?: Record<string, unknown>[];
}

export const headFor = (key: PageKey, path: string, overrides: HeadOverrides = {}) => {
  const meta = pageByKey(key);
  return {
    title: overrides.title ?? meta.title,
    description: overrides.description ?? meta.description,
    canonical: canonicalFor(path),
    robots: overrides.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    schemas: overrides.schemas ?? schemasFor(key, path),
  };
};

import { useEffect } from 'react';
import pagesData from './pages.json';
import { APK, SITE_ORIGIN, SITE_URL, asset, canonicalFor, developer, faqs, site } from './config';

export type PageKey =
  | 'home'
  | 'features'
  | 'download'
  | 'support'
  | 'developers'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'changelog'
  | 'app'
  | 'notfound';

export interface PageMeta {
  key: PageKey;
  path: string;
  title: string;
  description: string;
  priority: number;
  changefreq: string;
}

export const pages = pagesData as PageMeta[];

export const pageByKey = (key: PageKey): PageMeta =>
  pages.find((p) => p.key === key) || pages[0];

const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

export const breadcrumb = (path: string) => {
  const items = [{ name: 'Home', url: SITE_URL }];
  if (path !== '/') {
    const label = path.replace(/\//g, '');
    items.push({ name: label.charAt(0).toUpperCase() + label.slice(1), url: canonicalFor(path) });
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
};

export const schemasFor = (key: PageKey, path: string) => {
  const meta = pageByKey(key);
  const url = canonicalFor(path);
  const schemas: Record<string, unknown>[] = [];

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: SITE_URL,
    inLanguage: 'en-IN',
    description: site.description,
    publisher: {
      '@type': 'Person',
      name: developer.name,
      url: SITE_ORIGIN,
    },
  };

  const webpage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: meta.title,
    description: meta.description,
    url,
    isPartOf: { '@type': 'WebSite', name: site.name, url: SITE_URL },
    inLanguage: 'en-IN',
    primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_URL}og.png` },
  };

  schemas.push(webpage);
  if (path !== '/') schemas.push(breadcrumb(path));

  if (key === 'home') {
    schemas.push(website);
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'MobileApplication',
      name: site.name,
      operatingSystem: 'Android 8.0+',
      applicationCategory: site.appCategory,
      applicationSubCategory: 'Travel expense tracker',
      softwareVersion: APK.version,
      fileSize: `${APK.mb}MB`,
      downloadUrl: APK.url.startsWith('http') ? APK.url : `${SITE_ORIGIN}${APK.url}`,
      installUrl: `${SITE_URL}download/`,
      inLanguage: ['en', 'hi', 'mr', 'te', 'ta', 'gu'],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      author: {
        '@type': 'Person',
        name: developer.name,
        url: site.githubUser,
      },
      description: site.description,
      screenshot: [
        `${SITE_URL}screens/06-dashboard-1080.webp`,
        `${SITE_URL}screens/07-settlement-1080.webp`,
        `${SITE_URL}screens/01-activity-1080.webp`,
      ],
    });
  }

  if (key === 'home' || key === 'support' || key === 'download') {
    const visibleFaqs = key === 'home' ? faqs.slice(0, 5) : faqs;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: visibleFaqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  if (key === 'developers') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: developer.name,
      alternateName: 'gkm563',
      url: site.portfolio,
      image: `${SITE_URL}Gautam_Kumar_Maurya.jpg`,
      email: `mailto:${site.email}`,
      jobTitle: 'Full-stack developer',
      sameAs: [site.githubUser, site.linkedin],
      knowsAbout: ['React Native', 'Expo', 'Firebase', 'TypeScript', 'Cyber security', 'Settlement algorithms'],
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'IIT (BHU) Varanasi' },
      description: developer.bio,
    });
  }

  if (key === 'privacy') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'PrivacyPolicy',
      name: 'TripSync Privacy Policy',
      url,
      dateModified: '2026-12-10',
    });
  }

  if (key === 'terms') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'TripSync Terms of Use',
      url,
      dateModified: '2026-12-10',
    });
  }

  return schemas;
};

interface SeoOptions {
  key: PageKey;
  path?: string;
  title?: string;
  description?: string;
  noindex?: boolean;
}

export const useSeo = ({ key, path, title, description, noindex }: SeoOptions) => {
  useEffect(() => {
    const meta = pageByKey(key);
    const pagePath = path ?? meta.path;
    const finalTitle = title ?? meta.title;
    const finalDescription = description ?? meta.description;
    const url = canonicalFor(pagePath);
    const image = `${SITE_URL}og.png`;

    document.title = finalTitle;
    setMeta('name', 'description', finalDescription);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', site.name);
    setMeta('property', 'og:title', finalTitle);
    setMeta('property', 'og:description', finalDescription);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:width', '1200');
    setMeta('property', 'og:image:height', '630');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', finalTitle);
    setMeta('name', 'twitter:description', finalDescription);
    setMeta('name', 'twitter:image', image);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    const existing = document.getElementById('tripsync-page-schema');
    if (existing) existing.remove();
    if (noindex) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'tripsync-page-schema';
    script.textContent = JSON.stringify(schemasFor(key, pagePath));
    document.head.appendChild(script);
  }, [key, path, title, description, noindex]);
};

export const screenAsset = (id: string, width: 540 | 810 | 1080 = 810) =>
  asset(`screens/${id}-${width}.webp`);

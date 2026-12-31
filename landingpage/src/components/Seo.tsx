import { useEffect } from 'react';

interface SeoProps {
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: string;
  readonly language?: 'es' | 'en';
  readonly alternatePaths?: Partial<Record<'es' | 'en', string>>;
  readonly jsonLd?: Record<string, unknown>;
}

export default function Seo({ title, description, canonicalPath, language = 'es', alternatePaths, jsonLd }: SeoProps) {
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = language;

    const setMeta = (name: string, content: string) => {
      let element = document.head.querySelector(`meta[name="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute('name', name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    setMeta('description', description);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `https://www.brokermikecr.com${canonicalPath}`);

    document.head.querySelectorAll('link[data-seo-alternate]').forEach((element) => element.remove());
    if (alternatePaths) {
      Object.entries(alternatePaths).forEach(([alternateLanguage, alternatePath]) => {
        if (!alternatePath) return;
        const alternate = document.createElement('link');
        alternate.setAttribute('rel', 'alternate');
        alternate.setAttribute('hreflang', alternateLanguage);
        alternate.setAttribute('href', `https://www.brokermikecr.com${alternatePath}`);
        alternate.setAttribute('data-seo-alternate', alternateLanguage);
        document.head.appendChild(alternate);
      });
      const xDefault = alternatePaths.es;
      if (xDefault) {
        const alternate = document.createElement('link');
        alternate.setAttribute('rel', 'alternate');
        alternate.setAttribute('hreflang', 'x-default');
        alternate.setAttribute('href', `https://www.brokermikecr.com${xDefault}`);
        alternate.setAttribute('data-seo-alternate', 'x-default');
        document.head.appendChild(alternate);
      }
    }

    let script = document.head.querySelector('script[data-seo-jsonld]');
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script');
        script.setAttribute('type', 'application/ld+json');
        script.setAttribute('data-seo-jsonld', 'true');
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) {
      script.remove();
    }
  }, [alternatePaths, canonicalPath, description, jsonLd, language, title]);

  return null;
}

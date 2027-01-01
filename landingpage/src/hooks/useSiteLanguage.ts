import { useLocation } from 'react-router-dom';
import { PUBLIC_COLLECTIONS } from '../utils/catalogCollections.mjs';

export type SiteLanguage = 'es' | 'en';

export function useSiteLanguage() {
  const location = useLocation();
  const isEnglish = location.pathname === '/en' || location.pathname.startsWith('/en/');
  const language: SiteLanguage = isEnglish ? 'en' : 'es';

  const localizePath = (esPath: string, enPath: string) => (isEnglish ? enPath : esPath);

  const switchLanguagePath = () => {
    const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';

    if (isEnglish) {
      if (normalizedPath === '/en') {
        return `/${location.search}${location.hash}`.replace(/\/(?=[?#])/, '/');
      }

      const registeredCollection = PUBLIC_COLLECTIONS.find((collection) => collection.routes.en.replace(/\/+$/, '') === normalizedPath);
      const spanishPath = registeredCollection?.routes.es
        ?? ({
          '/en/catalog': '/catalogo',
          '/en/site-map': '/mapa-del-sitio',
          '/en/legal-notice': '/aviso-legal',
          '/en/privacy': '/privacidad',
          '/en/cookies': '/cookies',
          '/en/properties': '/propiedades/',
        }[normalizedPath]
          ?? (normalizedPath.startsWith('/en/properties/')
            ? `${normalizedPath.replace(/^\/en\/properties\//, '/propiedades/')}/`
            : normalizedPath.replace(/^\/en/, '') || '/'));

      return `${spanishPath}${location.search}${location.hash}`;
    }

    if (normalizedPath === '/') {
      return `/en${location.search}${location.hash}`;
    }

    const registeredCollection = PUBLIC_COLLECTIONS.find((collection) => collection.routes.es.replace(/\/+$/, '') === normalizedPath);
    const englishPath = registeredCollection?.routes.en
      ?? ({
        '/catalogo': '/en/catalog',
        '/mapa-del-sitio': '/en/site-map',
        '/aviso-legal': '/en/legal-notice',
        '/privacidad': '/en/privacy',
        '/cookies': '/en/cookies',
        '/propiedades': '/en/properties/',
      }[normalizedPath]
        ?? (normalizedPath.startsWith('/propiedades/')
          ? `${normalizedPath.replace(/^\/propiedades\//, '/en/properties/')}/`
          : `/en${normalizedPath}`));

    return `${englishPath}${location.search}${location.hash}`;
  };

  return {
    language,
    isEnglish,
    localizePath,
    switchLanguagePath,
  };
}

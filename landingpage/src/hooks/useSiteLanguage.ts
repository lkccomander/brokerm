import { useLocation } from 'react-router-dom';

export type SiteLanguage = 'es' | 'en';

export function useSiteLanguage() {
  const location = useLocation();
  const isEnglish = location.pathname === '/en' || location.pathname.startsWith('/en/');
  const language: SiteLanguage = isEnglish ? 'en' : 'es';

  const localizePath = (esPath: string, enPath: string) => (isEnglish ? enPath : esPath);

  const switchLanguagePath = () => {
    if (isEnglish) {
      if (location.pathname === '/en') {
        return `/${location.search}${location.hash}`.replace(/\/(?=[?#])/, '/');
      }

      const spanishPath =
        location.pathname === '/en/catalog'
          ? '/catalogo'
          : location.pathname === '/en/site-map'
            ? '/mapa-del-sitio'
            : location.pathname === '/en/legal-notice'
              ? '/aviso-legal'
              : location.pathname === '/en/privacy'
                ? '/privacidad'
                : location.pathname === '/en/cookies'
                  ? '/cookies'
              : location.pathname.startsWith('/en/properties/')
                ? location.pathname.replace(/^\/en\/properties\//, '/propiedades/')
            : location.pathname.replace(/^\/en/, '') || '/';

      return `${spanishPath}${location.search}${location.hash}`;
    }

    if (location.pathname === '/') {
      return `/en${location.search}${location.hash}`;
    }

    const englishPath =
      location.pathname === '/catalogo'
        ? '/en/catalog'
        : location.pathname === '/mapa-del-sitio'
          ? '/en/site-map'
          : location.pathname === '/aviso-legal'
            ? '/en/legal-notice'
            : location.pathname === '/privacidad'
              ? '/en/privacy'
              : location.pathname === '/cookies'
                ? '/en/cookies'
                : location.pathname.startsWith('/propiedades/')
                  ? location.pathname.replace(/^\/propiedades\//, '/en/properties/')
          : `/en${location.pathname}`;

    return `${englishPath}${location.search}${location.hash}`;
  };

  return {
    language,
    isEnglish,
    localizePath,
    switchLanguagePath,
  };
}

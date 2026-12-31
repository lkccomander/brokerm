import { useLocation } from 'react-router-dom';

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

      const spanishPath =
        normalizedPath === '/en/catalog'
          ? '/catalogo'
          : normalizedPath === '/en/site-map'
            ? '/mapa-del-sitio'
            : normalizedPath === '/en/legal-notice'
              ? '/aviso-legal'
              : normalizedPath === '/en/privacy'
                ? '/privacidad'
                : normalizedPath === '/en/cookies'
                  ? '/cookies'
                  : normalizedPath === '/en/properties'
                    ? '/propiedades/'
                  : normalizedPath === '/en/rent/apartments/heredia'
                    ? '/alquiler/apartamentos/heredia/'
                    : normalizedPath === '/en/rent/apartments/heredia/2-bedrooms'
                      ? '/alquiler/apartamentos/heredia/2-habitaciones/'
                      : normalizedPath.startsWith('/en/properties/')
                        ? `${normalizedPath.replace(/^\/en\/properties\//, '/propiedades/')}/`
                        : normalizedPath.replace(/^\/en/, '') || '/';

      return `${spanishPath}${location.search}${location.hash}`;
    }

    if (normalizedPath === '/') {
      return `/en${location.search}${location.hash}`;
    }

    const englishPath =
      normalizedPath === '/catalogo'
        ? '/en/catalog'
        : normalizedPath === '/mapa-del-sitio'
          ? '/en/site-map'
          : normalizedPath === '/aviso-legal'
            ? '/en/legal-notice'
            : normalizedPath === '/privacidad'
              ? '/en/privacy'
              : normalizedPath === '/cookies'
                ? '/en/cookies'
            : normalizedPath === '/propiedades'
              ? '/en/properties/'
                : normalizedPath === '/alquiler/apartamentos/heredia'
                  ? '/en/rent/apartments/heredia/'
                  : normalizedPath === '/alquiler/apartamentos/heredia/2-habitaciones'
                    ? '/en/rent/apartments/heredia/2-bedrooms/'
                    : normalizedPath.startsWith('/propiedades/')
                      ? `${normalizedPath.replace(/^\/propiedades\//, '/en/properties/')}/`
                      : `/en${normalizedPath}`;

    return `${englishPath}${location.search}${location.hash}`;
  };

  return {
    language,
    isEnglish,
    localizePath,
    switchLanguagePath,
  };
}

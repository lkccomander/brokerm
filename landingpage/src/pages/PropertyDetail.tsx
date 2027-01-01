import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import TopNavBar from '../components/TopNavBar';
import Footer from '../components/Footer';
import Seo from '../components/Seo';
import ContactForm from '../components/ContactForm';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { getBestPublicCollectionForProperty } from '../utils/catalogCollections.mjs';
import { getSearchLocationLabel, isCatalogCategoryFilter } from '../utils/catalogSearch';
import { getPropertyJsonLd, getPropertySeoData } from '../utils/propertySeo.mjs';
import { buildWhatsAppUrl, trackWhatsAppClick } from '../utils/whatsapp';
import { trackEvent } from '../utils/analytics';

export default function PropertyDetail() {
  const { propertyId } = useParams<{ propertyId: string }>();
  const { catalogProperties } = usePublishedCatalog();
  const { isEnglish, localizePath } = useSiteLanguage();
  const routeLocation = useLocation();
  const property = catalogProperties.find((item) => item.id === propertyId);
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const [showReelModal, setShowReelModal] = useState(false);
  const [failedImageSrc, setFailedImageSrc] = useState('');
  const contactFormRef = useRef<HTMLDivElement | null>(null);
  const propertyEmbedUrl = property?.embedUrl;
  const propertySourceUrl = property?.sourceUrl;
  const reelEmbedUrl = useMemo(() => {
    if (propertyEmbedUrl) {
      return propertyEmbedUrl;
    }

    if (!propertySourceUrl) {
      return '';
    }

    try {
      const parsed = new URL(propertySourceUrl);
      if (!parsed.hostname.includes('instagram.com')) {
        return '';
      }

      const parts = parsed.pathname.split('/').filter(Boolean);
      const mediaIndex = parts.findIndex((part) => ['reel', 'p'].includes(part));
      if (mediaIndex === -1 || parts.length <= mediaIndex + 1) {
        return '';
      }

      return `https://www.instagram.com/${parts[mediaIndex]}/${parts[mediaIndex + 1]}/embed/captioned/`;
    } catch {
      return '';
    }
  }, [propertyEmbedUrl, propertySourceUrl]);

  useEffect(() => {
    if (isContactFormOpen) {
      contactFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [isContactFormOpen]);

  useEffect(() => {
    if (!showReelModal) {
      return undefined;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowReelModal(false);
      }
    };

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [showReelModal]);

  if (!property) {
    return (
      <><Seo title={isEnglish ? 'Property not found | Broker Mike' : 'Propiedad no encontrada | Broker Mike'} description={isEnglish ? 'This property is not available.' : 'Esta propiedad no está disponible.'} canonicalPath={isEnglish ? `/en/properties/${propertyId ?? ''}/` : `/propiedades/${propertyId ?? ''}/`} language={isEnglish ? 'en' : 'es'} /><TopNavBar /><main className="min-h-[70vh] px-8 pt-36 text-center"><h1 className="text-4xl font-bold text-on-surface">{isEnglish ? 'Property not found' : 'Propiedad no encontrada'}</h1><p className="mt-4 text-tertiary">{isEnglish ? 'The listing may have been removed or is unavailable.' : 'La publicación pudo haber sido retirada o no está disponible.'}</p><Link className="mt-8 inline-flex rounded-xl bg-primary px-5 py-3 font-semibold text-on-primary" to={localizePath('/catalogo', '/en/catalog')}>{isEnglish ? 'Back to catalog' : 'Volver al catálogo'}</Link></main><Footer /></>
    );
  }

  const language = isEnglish ? 'en' : 'es';
  const { title, location, details, price, path, description } = getPropertySeoData(property, language);
  const whatsappContext = {
    locale: isEnglish ? 'en' as const : 'es' as const,
    placement: 'property_reel_modal',
    pagePath: `${routeLocation.pathname}${routeLocation.search}${routeLocation.hash}`,
    propertyId: property.id,
    propertyTitle: title,
    propertySourceUrl: property.sourceUrl,
  };
  const whatsappUrl = buildWhatsAppUrl(whatsappContext, property.contactPhone);
  const trackInquiryClick = () => trackEvent('property_inquiry_click', {
    property_id: property.id,
    locale: isEnglish ? 'en' : 'es',
    channel: 'property-detail',
  });
  const imageFailed = failedImageSrc === property.image;
  const propertyImage = imageFailed ? (
    <div className="flex min-h-[360px] h-full w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-surface-container via-surface-container-high to-surface-container px-6 text-center text-on-surface">
      <span className="material-symbols-outlined text-5xl text-primary/80">image_not_supported</span>
      <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-primary">
        {isEnglish ? 'Image unavailable' : 'Imagen no disponible'}
      </p>
      <p className="mt-2 max-w-xs text-sm text-tertiary">
        {isEnglish ? 'This listing image could not be loaded.' : 'No se pudo cargar la imagen de esta propiedad.'}
      </p>
    </div>
  ) : (
    <img
      className="h-full max-h-[620px] min-h-[360px] w-full rounded-2xl object-cover"
      src={property.image}
      alt={title}
      onError={() => setFailedImageSrc(property.image)}
    />
  );
  const status = property.status === 'rentada' ? (isEnglish ? 'Rented' : 'Rentada') : property.status === 'vendida' ? (isEnglish ? 'Sold' : 'Vendida') : (isEnglish ? 'Available' : 'Disponible');
  const collectionParams = new URLSearchParams();
  const categoryFilter = property.category ?? 'todas';
  if (isCatalogCategoryFilter(categoryFilter) && categoryFilter !== 'todas') {
    collectionParams.set('tipo', categoryFilter);
  }
  const searchLocationKey = property.searchLocationKey?.trim();
  if (searchLocationKey && searchLocationKey !== 'ubicacion-por-confirmar') {
    collectionParams.set('ubicacion', searchLocationKey);
  }
  const registeredCollection = getBestPublicCollectionForProperty(property);
  const collectionPath = registeredCollection
    ? registeredCollection.routes[language]
    : `${localizePath('/catalogo', '/en/catalog')}${collectionParams.toString() ? `?${collectionParams.toString()}` : ''}`;
  const locationLabel = getSearchLocationLabel(property, isEnglish);
  const collectionLabel = registeredCollection
    ? (isEnglish ? `View more options: ${registeredCollection.heading.en}` : `Ver más opciones: ${registeredCollection.heading.es}`)
    : searchLocationKey && searchLocationKey !== 'ubicacion-por-confirmar'
    ? (isEnglish ? `View more properties in ${locationLabel}` : `Ver más propiedades en ${locationLabel}`)
    : (isEnglish ? 'View more properties in the catalog' : 'Ver más propiedades en el catálogo');

  return (
    <>
      <Seo
        title={`${title} | Broker Mike`}
        description={description}
        canonicalPath={path}
        language={language}
        alternatePaths={{
          es: `/propiedades/${property.id}/`,
          en: `/en/properties/${property.id}/`,
        }}
        jsonLd={getPropertyJsonLd(property, language)}
      />
      <TopNavBar />
      <main className="bg-surface px-8 pb-20 pt-32">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap gap-4">
            <Link className="text-sm font-semibold text-primary" to={localizePath('/catalogo', '/en/catalog')}>
              ← {isEnglish ? 'Back to catalog' : 'Volver al catálogo'}
            </Link>
            {collectionPath && (
              <Link className="text-sm font-semibold text-primary" to={collectionPath}>
                ↗ {collectionLabel}
              </Link>
            )}
          </div>
          <article className="mt-6 grid gap-10 rounded-3xl bg-surface-container-lowest p-6 shadow-xl md:grid-cols-2 md:p-10">
            <div>
              {reelEmbedUrl ? (
                <button
                  type="button"
                  className="group relative block min-h-[360px] w-full overflow-hidden rounded-2xl border-0 bg-transparent p-0 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
                  onClick={() => setShowReelModal(true)}
                  aria-label={isEnglish ? `Play reel for ${title}` : `Ver reel de ${title}`}
                >
                  {propertyImage}
                  <span className="absolute inset-x-0 bottom-5 mx-auto inline-flex w-fit items-center gap-2 rounded-full bg-black/65 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm transition group-hover:bg-black/80">
                    <span className="material-symbols-outlined text-base">play_arrow</span>
                    {isEnglish ? 'Play reel' : 'Ver reel'}
                  </span>
                </button>
              ) : propertyImage}
              {propertySourceUrl && (
                <a
                  className="mt-3 inline-flex text-sm font-semibold text-primary hover:underline"
                  href={propertySourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {isEnglish ? 'View original Instagram post' : 'Ver publicación original en Instagram'}
                </a>
              )}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                {status} · {property.category === 'venta' ? (isEnglish ? 'For sale' : 'Venta') : (isEnglish ? 'For rent' : 'Alquiler')}
              </p>
              <h1 className="mt-4 text-4xl font-extrabold text-on-surface">{title}</h1>
              <p className="mt-3 text-lg text-tertiary">{location}</p>
              <p className="mt-8 text-3xl font-extrabold text-primary">{price}</p>
              {(property.beds > 0 || property.baths > 0) && (
                <p className="mt-4 text-sm text-tertiary">
                  {property.beds > 0 ? `${property.beds} ${isEnglish ? 'bedrooms' : 'habitaciones'}` : ''}
                  {property.beds > 0 && property.baths > 0 ? ' · ' : ''}
                  {property.baths > 0 ? `${property.baths} ${isEnglish ? 'bathrooms' : 'baños'}` : ''}
                </p>
              )}
              <ul className="mt-8 space-y-3 text-on-surface">
                {details?.map((detail) => <li key={detail}>• {detail}</li>)}
              </ul>
              {property.contactPhone && (
                <a
                  className="mt-8 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-semibold text-emerald-700 transition-all hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-500 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={isEnglish ? `Contact ${title} on WhatsApp at ${property.contactPhone}` : `Contactar por WhatsApp sobre ${title} al ${property.contactPhone}`}
                  onClick={() => trackWhatsAppClick(whatsappContext)}
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">chat</span>
                  <span>WhatsApp · {property.contactPhone}</span>
                </a>
              )}
              <button
                type="button"
                className="mt-6 flex w-fit rounded-xl bg-primary px-5 py-3 font-bold text-on-primary"
                aria-expanded={isContactFormOpen}
                onClick={() => {
                  if (!isContactFormOpen) trackInquiryClick();
                  setIsContactFormOpen((open) => !open);
                }}
              >
                {isContactFormOpen
                  ? (isEnglish ? 'Close inquiry form' : 'Cerrar formulario')
                  : (isEnglish ? 'I am interested' : 'Me interesa')}
              </button>
            </div>
          </article>
          {isContactFormOpen && (
            <div ref={contactFormRef} className="mt-8 overflow-hidden rounded-3xl scroll-mt-24">
              <ContactForm initialPropertyId={property.id} />
            </div>
          )}
        </div>
      </main>
      {showReelModal && reelEmbedUrl && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-sm"
          role="presentation"
          onMouseDown={() => setShowReelModal(false)}
        >
          <div
            className="relative max-h-[calc(100vh-4rem)] w-full max-w-3xl overflow-y-auto rounded-3xl bg-surface-container shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={isEnglish ? `${title} Instagram Reel` : `Reel de Instagram de ${title}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-surface-container px-5 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-tertiary">
                  {isEnglish ? 'Instagram Reel' : 'Reel de Instagram'}
                </p>
                <h2 className="mt-1 text-lg font-bold text-on-surface">{title}</h2>
              </div>
              <button
                type="button"
                className="rounded-full bg-surface-container-high px-3 py-2 text-xs font-bold uppercase tracking-wide text-on-surface transition hover:brightness-110"
                onClick={() => setShowReelModal(false)}
              >
                {isEnglish ? 'Close' : 'Cerrar'}
              </button>
            </div>
            <div className="aspect-[4/5] max-h-[calc(100vh-12rem)] w-full bg-black">
              <iframe
                className="h-full w-full"
                src={reelEmbedUrl}
                title={`${title} reel`}
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                frameBorder="0"
                scrolling="no"
              />
            </div>
            {(property.contactPhone || property.inquiryEnabled) && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-container px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  {property.contactPhone ? (
                    <a
                      className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={isEnglish ? `Contact ${title} on WhatsApp` : `Contactar por WhatsApp sobre ${title}`}
                      onClick={() => trackWhatsAppClick(whatsappContext)}
                    >
                      <span className="material-symbols-outlined text-base">call</span>
                      {property.contactPhone}
                    </a>
                  ) : (
                    <div />
                  )}
                  {property.sourceUrl && (
                    <a
                      className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold text-primary transition hover:bg-primary/5 hover:underline"
                      href={property.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span className="material-symbols-outlined text-base">open_in_new</span>
                      {isEnglish ? 'Instagram post' : 'Publicación en Instagram'}
                    </a>
                  )}
                </div>
                {property.inquiryEnabled && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wide text-on-primary shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:brightness-110"
                    onClick={() => {
                      setShowReelModal(false);
                      trackInquiryClick();
                      setIsContactFormOpen(true);
                    }}
                  >
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    {isEnglish ? 'I am interested' : 'Me interesa'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}

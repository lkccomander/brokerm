import { useMemo, useState } from 'react';
import type { Property } from '../types';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { getPropertyPriceDisplay } from '../utils/catalogPricing.mjs';
import { buildWhatsAppUrl, trackWhatsAppClick } from '../utils/whatsapp';
import { trackEvent } from '../utils/analytics';
import { getPublicCollectionByPath } from '../utils/catalogCollections.mjs';

export interface PropertyCardProps {
  readonly property: Property;
  readonly className?: string;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ 
  property, 
  className = '' 
}) => {
  const [showReelModal, setShowReelModal] = useState(false);
  const [failedImageSrc, setFailedImageSrc] = useState('');
  const { isEnglish, localizePath } = useSiteLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const localizedTitle = isEnglish ? property.translations?.en?.title ?? property.title : property.title;
  const localizedLocation = isEnglish ? property.translations?.en?.location ?? property.location : property.location;
  const localizedDetails = isEnglish ? property.translations?.en?.details ?? property.details : property.details;
  const whatsappContext = {
    locale: isEnglish ? 'en' as const : 'es' as const,
    placement: 'property_reel_modal',
    pagePath: `${location.pathname}${location.search}${location.hash}`,
    propertyId: property.id,
    propertyTitle: localizedTitle,
    propertySourceUrl: property.sourceUrl,
  };
  const whatsappUrl = buildWhatsAppUrl(whatsappContext, property.contactPhone);

  const imageFailed = failedImageSrc === property.image;
  const reelEmbedUrl = useMemo(() => {
    if (property.embedUrl) {
      return property.embedUrl;
    }

    if (!property.sourceUrl) {
      return '';
    }

    try {
      const parsed = new URL(property.sourceUrl);
      if (!parsed.hostname.includes('instagram.com')) {
        return '';
      }

      const parts = parsed.pathname.split('/').filter(Boolean);
      const mediaIndex = parts.findIndex((part) => ['reel', 'p'].includes(part));
      if (mediaIndex === -1 || parts.length <= mediaIndex + 1) {
        return '';
      }

      const mediaType = parts[mediaIndex];
      const mediaId = parts[mediaIndex + 1];
      return `https://www.instagram.com/${mediaType}/${mediaId}/embed/captioned/`;
    } catch {
      return '';
    }
  }, [property.embedUrl, property.sourceUrl]);
  const badgeClasses = {
    primary: 'bg-primary text-white',
    secondary: 'bg-secondary text-white',
    tertiary: 'bg-tertiary text-white',
  } as const;
  const badgeTextMap: Record<string, string> = {
    'SE RENTA': 'FOR RENT',
    'SE ALQUILA': 'FOR RENT',
    'SE VENDE': 'FOR SALE',
    'SE ALQUILAN': 'FOR LEASE',
  };
  const openReelModal = () => {
    setShowReelModal(true);
  };
  const openInterestPage = () => {
    trackEvent('property_inquiry_click', {
      property_id: property.id,
      locale: isEnglish ? 'en' : 'es',
      channel: getPublicCollectionByPath(location.pathname) ? 'collection' : location.pathname.includes('catalog') || location.pathname.includes('catalogo') ? 'catalog' : 'landing',
    });
    const inquiryPath = localizePath('/propiedades/', '/en/properties/');
    navigate(`${inquiryPath}?propiedad=${encodeURIComponent(property.id)}&origen=landing#contacto`);
  };
  const openPropertyDetail = () => {
    trackEvent('property_detail_open', {
      property_id: property.id,
      locale: isEnglish ? 'en' : 'es',
      channel: getPublicCollectionByPath(location.pathname) ? 'collection' : location.pathname.includes('catalog') || location.pathname.includes('catalogo') ? 'catalog' : 'landing',
    });
  };
  const thumbnailImage = imageFailed ? (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-surface-container via-surface-container-high to-surface-container px-6 text-center text-on-surface">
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
      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
      alt={localizedTitle}
      src={property.image}
      loading="lazy"
      onError={() => setFailedImageSrc(property.image)}
    />
  );
  const reelBadge = reelEmbedUrl ? (
    <span className="absolute inset-x-0 bottom-4 mx-auto inline-flex w-fit items-center gap-2 rounded-full bg-black/65 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm transition group-hover:bg-black/80">
      <span className="material-symbols-outlined text-base">play_arrow</span>
      {isEnglish ? 'Play reel' : 'Ver reel'}
    </span>
  ) : null;
  const propertyBadge = property.badge ? (
    <div className="absolute top-14 left-4">
      <span className={`${badgeClasses[property.badge.variant]} text-[10px] font-bold px-3 py-1 rounded-full tracking-tighter uppercase`}>
        {isEnglish ? (property.translations?.en?.badgeText ?? badgeTextMap[property.badge.text] ?? property.badge.text) : property.badge.text}
      </span>
    </div>
  ) : null;

  return (
    <div className={`group bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 ${className}`}>
      {reelEmbedUrl ? (
        <button
          type="button"
          className="relative block h-72 w-full cursor-pointer overflow-hidden border-0 bg-transparent p-0 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
          onClick={openReelModal}
          aria-label={isEnglish ? `Play reel for ${localizedTitle}` : `Ver reel de ${localizedTitle}`}
        >
          {thumbnailImage}
          {reelBadge}
          {propertyBadge}
        </button>
      ) : (
        <div className="relative h-72 overflow-hidden">
          {thumbnailImage}
          {propertyBadge}
        </div>
      )}
      {showReelModal && reelEmbedUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-sm">
          <div className="relative max-h-[calc(100vh-4rem)] w-full max-w-3xl overflow-y-auto rounded-3xl bg-surface-container shadow-2xl">
            <div className="flex items-center justify-between border-b border-surface-container px-5 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-tertiary">
                  {isEnglish ? 'Instagram Reel' : 'Reel de Instagram'}
                </p>
                <h4 className="mt-1 text-lg font-bold text-on-surface">{localizedTitle}</h4>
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
                title={`${localizedTitle} reel`}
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
                      aria-label={isEnglish ? `Contact ${localizedTitle} on WhatsApp` : `Contactar por WhatsApp sobre ${localizedTitle}`}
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
                    onClick={openInterestPage}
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
      <div className="p-8">
        <h3 className="font-headline text-xl font-bold text-on-surface mb-2"><Link className="hover:text-primary" onClick={openPropertyDetail} to={localizePath(`/propiedades/${property.id}/`, `/en/properties/${property.id}/`)}>{localizedTitle}</Link></h3>
        <Link
          className="mb-5 inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs font-bold uppercase tracking-wide text-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-white hover:shadow-lg hover:shadow-primary/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25"
          to={localizePath(`/propiedades/${property.id}/`, `/en/properties/${property.id}/`)}
          onClick={openPropertyDetail}
          aria-label={isEnglish ? `See full details for ${localizedTitle}` : `Ver la ficha completa de ${localizedTitle}`}
        >
          <span className="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</span>
          {isEnglish ? 'See full details' : 'Ver ficha completa'}
        </Link>
        <p className="text-tertiary text-sm mb-6 flex items-center gap-1">
          <span className="material-symbols-outlined text-base">location_on</span> {localizedLocation}
        </p>
        {localizedDetails && localizedDetails.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {localizedDetails.map((detail) => (
              <span
                key={detail}
                className="rounded-full bg-surface-container px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-tertiary"
              >
                {detail}
              </span>
            ))}
          </div>
        )}
        <div className="flex justify-between items-center py-4 border-t border-surface-container">
          <div className="text-2xl font-extrabold text-primary">
            {getPropertyPriceDisplay(property, isEnglish)}
          </div>
          {(property.beds > 0 || property.baths > 0) && (
            <div className="flex gap-4 text-tertiary">
              {property.beds > 0 && (
                <div className="flex items-center gap-1 text-xs font-medium">
                  <span className="material-symbols-outlined text-sm">bed</span> {property.beds}
                </div>
              )}
              {property.baths > 0 && (
                <div className="flex items-center gap-1 text-xs font-medium">
                  <span className="material-symbols-outlined text-sm">shower</span> {property.baths}
                </div>
              )}
            </div>
          )}
        </div>
        {(property.contactPhone || property.inquiryEnabled) && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {property.contactPhone && (
              <div className="flex items-center gap-2 text-sm font-semibold text-secondary">
                <span className="material-symbols-outlined text-base">call</span>
                {property.contactPhone}
              </div>
            )}
            {property.inquiryEnabled && (
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wide text-on-primary shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:brightness-110"
                onClick={openInterestPage}
              >
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                {isEnglish ? 'I am interested' : 'Me interesa'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyCard;

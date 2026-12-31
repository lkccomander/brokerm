import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import TopNavBar from '../components/TopNavBar';
import Footer from '../components/Footer';
import Seo from '../components/Seo';
import ContactForm from '../components/ContactForm';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { getPropertyPriceDisplay } from '../utils/catalogPricing.mjs';
import { inferSearchLocationLabel, isCatalogCategoryFilter } from '../utils/catalogSearch';

export default function PropertyDetail() {
  const { propertyId } = useParams<{ propertyId: string }>();
  const { catalogProperties } = usePublishedCatalog();
  const { isEnglish, localizePath } = useSiteLanguage();
  const property = catalogProperties.find((item) => item.id === propertyId);
  const [isContactFormOpen, setIsContactFormOpen] = useState(false);
  const contactFormRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isContactFormOpen) {
      contactFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [isContactFormOpen]);

  if (!property) {
    return (
      <><Seo title={isEnglish ? 'Property not found | Broker Mike' : 'Propiedad no encontrada | Broker Mike'} description={isEnglish ? 'This property is not available.' : 'Esta propiedad no está disponible.'} canonicalPath={isEnglish ? `/en/properties/${propertyId ?? ''}` : `/propiedades/${propertyId ?? ''}`} language={isEnglish ? 'en' : 'es'} /><TopNavBar /><main className="min-h-[70vh] px-8 pt-36 text-center"><h1 className="text-4xl font-bold text-on-surface">{isEnglish ? 'Property not found' : 'Propiedad no encontrada'}</h1><p className="mt-4 text-tertiary">{isEnglish ? 'The listing may have been removed or is unavailable.' : 'La publicación pudo haber sido retirada o no está disponible.'}</p><Link className="mt-8 inline-flex rounded-xl bg-primary px-5 py-3 font-semibold text-on-primary" to={localizePath('/catalogo', '/en/catalog')}>{isEnglish ? 'Back to catalog' : 'Volver al catálogo'}</Link></main><Footer /></>
    );
  }

  const title = isEnglish ? property.translations?.en?.title ?? property.title : property.title;
  const location = isEnglish ? property.translations?.en?.location ?? property.location : property.location;
  const details = isEnglish ? property.translations?.en?.details ?? property.details : property.details;
  const price = getPropertyPriceDisplay(property, isEnglish);
  const path = isEnglish ? `/en/properties/${property.id}` : `/propiedades/${property.id}`;
  const description = `${title} — ${location}. ${price ?? (isEnglish ? 'Price on request' : 'Precio por consultar')}.`;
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
  const collectionPath = `${localizePath('/catalogo', '/en/catalog')}${collectionParams.toString() ? `?${collectionParams.toString()}` : ''}`;
  const locationLabel = inferSearchLocationLabel(property.location, isEnglish);
  const collectionLabel = searchLocationKey && searchLocationKey !== 'ubicacion-por-confirmar'
    ? (isEnglish ? `View more properties in ${locationLabel}` : `Ver más propiedades en ${locationLabel}`)
    : (isEnglish ? 'View more properties in the catalog' : 'Ver más propiedades en el catálogo');

  return (
    <>
      <Seo
        title={`${title} | Broker Mike`}
        description={description}
        canonicalPath={path}
        language={isEnglish ? 'en' : 'es'}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Broker Mike', item: 'https://www.brokermikecr.com/' },
            { '@type': 'ListItem', position: 2, name: title, item: `https://www.brokermikecr.com${path}` },
          ],
        }}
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
              <img className="h-full max-h-[620px] w-full rounded-2xl object-cover" src={property.image} alt={title} />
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
              {property.contactPhone && <p className="mt-8 font-semibold text-secondary">{property.contactPhone}</p>}
              <button
                type="button"
                className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 font-bold text-on-primary"
                aria-expanded={isContactFormOpen}
                onClick={() => setIsContactFormOpen((open) => !open)}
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
      <Footer />
    </>
  );
}

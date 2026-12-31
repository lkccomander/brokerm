import CatalogGrid from '../components/CatalogGrid';
import Footer from '../components/Footer';
import HerediaCollectionLinks from '../components/HerediaCollectionLinks';
import TopNavBar from '../components/TopNavBar';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import Seo from '../components/Seo';
import {
  PUBLIC_COLLECTIONS,
  getPublicCollection,
  selectRegisteredCollection,
} from '../utils/catalogCollections.mjs';

export interface PropertyCollectionProps {
  readonly collectionId: string;
}

export default function PropertyCollection({ collectionId }: PropertyCollectionProps) {
  const { isEnglish } = useSiteLanguage();
  const { catalogProperties, source } = usePublishedCatalog();
  const collection = getPublicCollection(collectionId);
  const language = isEnglish ? 'en' : 'es';
  const path = collection?.routes[language] ?? (isEnglish ? '/en/catalog' : '/catalogo');
  const properties = selectRegisteredCollection(catalogProperties, collectionId);
  const title = collection?.title[language] ?? 'Broker Mike';
  const description = collection?.description[language] ?? '';
  const heading = collection?.heading[language] ?? title;
  const countLabel = collection?.countLabel[language] ?? '';
  const locationLabel = collection?.locationLabel[language] ?? '';
  const breadcrumbLabel = collection?.breadcrumbLabel[language] ?? heading;
  const inventoryLoaded = source !== 'mockData';
  const jsonLd = collection ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: heading,
    numberOfItems: properties.length,
    itemListElement: properties.map((property, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: isEnglish ? property.translations?.en?.title ?? property.title : property.title,
      url: `https://www.brokermikecr.com${isEnglish ? `/en/properties/${property.id}/` : `/propiedades/${property.id}/`}`,
    })),
  } : undefined;
  const alternatePaths = collection ? {
    es: collection.routes.es,
    en: collection.routes.en,
  } : undefined;
  const relatedCollections = PUBLIC_COLLECTIONS.filter((item) => item.id !== collectionId);

  return (
    <>
      <Seo
        title={title}
        description={description}
        canonicalPath={path}
        language={isEnglish ? 'en' : 'es'}
        alternatePaths={alternatePaths}
        jsonLd={jsonLd}
      />
      <TopNavBar />
      <main className="bg-surface px-8 pb-12 pt-32">
        <div className="mx-auto max-w-7xl">
          <nav aria-label={isEnglish ? 'Breadcrumb' : 'Ruta de navegación'} className="mb-5 text-sm text-tertiary">
            <a className="hover:text-primary" href={isEnglish ? '/en/catalog' : '/catalogo'}>
              {isEnglish ? 'Property catalog' : 'Catálogo de propiedades'}
            </a>
            <span aria-hidden="true"> / </span>
            <span>{breadcrumbLabel}</span>
          </nav>
          <h1 className="text-3xl font-extrabold text-on-surface md:text-5xl">
            {heading}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-tertiary">
            {inventoryLoaded
              ? (isEnglish
                ? `${properties.length} ${countLabel} ${locationLabel} are listed below.`
                : `${properties.length} ${countLabel} ${locationLabel} aparecen abajo.`)
              : (isEnglish ? 'Loading the current published inventory…' : 'Cargando el inventario publicado actual…')}
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
            {relatedCollections.map((relatedCollection) => (
              <a
                key={relatedCollection.id}
                className="rounded-full bg-surface-container px-4 py-2 text-primary hover:underline"
                href={relatedCollection.routes[language]}
              >
                {relatedCollection.heading[language]}
              </a>
            ))}
          </div>
        </div>
      </main>
      {inventoryLoaded ? <CatalogGrid properties={properties} /> : null}
      <HerediaCollectionLinks />
      <Footer />
    </>
  );
}

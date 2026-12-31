import CatalogGrid from '../components/CatalogGrid';
import Footer from '../components/Footer';
import HerediaCollectionLinks from '../components/HerediaCollectionLinks';
import TopNavBar from '../components/TopNavBar';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import Seo from '../components/Seo';
import {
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

  return (
    <>
      <Seo title={title} description={description} canonicalPath={path} language={isEnglish ? 'en' : 'es'} />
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
            <a className="rounded-full bg-surface-container px-4 py-2 text-primary hover:underline" href={isEnglish ? '/en/rent/apartments/heredia/' : '/alquiler/apartamentos/heredia/'}>
              {isEnglish ? 'All apartments' : 'Todos los apartamentos'}
            </a>
            <a className="rounded-full bg-surface-container px-4 py-2 text-primary hover:underline" href={isEnglish ? '/en/rent/apartments/heredia/2-bedrooms/' : '/alquiler/apartamentos/heredia/2-habitaciones/'}>
              {isEnglish ? 'Two bedrooms' : '2 habitaciones'}
            </a>
          </div>
        </div>
      </main>
      {inventoryLoaded ? <CatalogGrid properties={properties} /> : null}
      <HerediaCollectionLinks />
      <Footer />
    </>
  );
}

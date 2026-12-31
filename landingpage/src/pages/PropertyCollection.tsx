import CatalogGrid from '../components/CatalogGrid';
import Footer from '../components/Footer';
import HerediaCollectionLinks from '../components/HerediaCollectionLinks';
import TopNavBar from '../components/TopNavBar';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import Seo from '../components/Seo';
import {
  selectHerediaApartmentRentals,
  selectHerediaTwoBedroomRentals,
} from '../utils/catalogCollections.mjs';

export interface PropertyCollectionProps {
  readonly twoBedrooms?: boolean;
}

export default function PropertyCollection({ twoBedrooms = false }: PropertyCollectionProps) {
  const { isEnglish } = useSiteLanguage();
  const { catalogProperties, source } = usePublishedCatalog();
  const allHerediaApartments = selectHerediaApartmentRentals(catalogProperties);
  const properties = twoBedrooms
    ? selectHerediaTwoBedroomRentals(catalogProperties)
    : allHerediaApartments;
  const path = twoBedrooms
    ? (isEnglish ? '/en/rent/apartments/heredia/2-bedrooms/' : '/alquiler/apartamentos/heredia/2-habitaciones/')
    : (isEnglish ? '/en/rent/apartments/heredia/' : '/alquiler/apartamentos/heredia/');
  const title = twoBedrooms
    ? (isEnglish ? 'Two-bedroom apartments for rent in Heredia | Broker Mike' : 'Apartamentos de 2 habitaciones en alquiler en Heredia | Broker Mike')
    : (isEnglish ? 'Apartments for rent in Heredia | Broker Mike' : 'Apartamentos en alquiler en Heredia | Broker Mike');
  const description = twoBedrooms
    ? (isEnglish ? 'Compare available two-bedroom apartments for rent in Heredia, Costa Rica, with Broker Mike.' : 'Compare apartamentos disponibles de 2 habitaciones en alquiler en Heredia, Costa Rica, con Broker Mike.')
    : (isEnglish ? 'Compare available apartments for rent in Heredia, Costa Rica, with Broker Mike.' : 'Compare apartamentos disponibles en alquiler en Heredia, Costa Rica, con Broker Mike.');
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
            <span>{isEnglish ? 'Heredia rentals' : 'Alquileres en Heredia'}</span>
          </nav>
          <h1 className="text-3xl font-extrabold text-on-surface md:text-5xl">
            {twoBedrooms
              ? (isEnglish ? 'Two-bedroom apartments for rent in Heredia' : 'Apartamentos en alquiler en Heredia con 2 habitaciones')
              : (isEnglish ? 'Apartments for rent in Heredia' : 'Apartamentos en alquiler en Heredia')}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-tertiary">
            {inventoryLoaded
              ? (isEnglish
                ? `${properties.length} currently available ${twoBedrooms ? 'two-bedroom apartments' : 'apartments'} in Heredia are listed below.`
                : `${properties.length} ${twoBedrooms ? 'apartamentos disponibles de 2 habitaciones' : 'apartamentos disponibles'} en Heredia aparecen abajo.`)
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

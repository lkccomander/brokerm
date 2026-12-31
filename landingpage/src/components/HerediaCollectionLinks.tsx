import { Link } from 'react-router-dom';
import { useSiteLanguage } from '../hooks/useSiteLanguage';

export default function HerediaCollectionLinks() {
  const { isEnglish } = useSiteLanguage();
  const generalPath = isEnglish ? '/en/rent/apartments/heredia/' : '/alquiler/apartamentos/heredia/';
  const twoBedroomsPath = isEnglish
    ? '/en/rent/apartments/heredia/2-bedrooms/'
    : '/alquiler/apartamentos/heredia/2-habitaciones/';

  return (
    <section aria-labelledby="heredia-collections-heading" className="bg-surface px-8 py-10">
      <div className="mx-auto max-w-7xl rounded-3xl border border-surface-container bg-surface-container-lowest p-6 md:p-8">
        <h2 id="heredia-collections-heading" className="text-xl font-bold text-on-surface">
          {isEnglish ? 'Renting an apartment in Heredia?' : '¿Busca apartamento en alquiler en Heredia?'}
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="rounded-xl bg-primary px-4 py-3 text-sm font-bold text-on-primary" to={generalPath}>
            {isEnglish ? 'Apartments for rent in Heredia' : 'Apartamentos en alquiler en Heredia'}
          </Link>
          <Link className="rounded-xl border border-primary/30 px-4 py-3 text-sm font-bold text-primary" to={twoBedroomsPath}>
            {isEnglish ? 'Two-bedroom apartments' : 'Apartamentos de 2 habitaciones'}
          </Link>
        </div>
      </div>
    </section>
  );
}

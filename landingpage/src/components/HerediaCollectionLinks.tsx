import { Link } from 'react-router-dom';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { PUBLIC_COLLECTIONS } from '../utils/catalogCollections.mjs';

export default function HerediaCollectionLinks() {
  const { isEnglish } = useSiteLanguage();
  const language = isEnglish ? 'en' : 'es';

  return (
    <section aria-labelledby="published-collections-heading" className="bg-surface px-8 py-10">
      <div className="mx-auto max-w-7xl rounded-3xl border border-surface-container bg-surface-container-lowest p-6 md:p-8">
        <h2 id="published-collections-heading" className="text-xl font-bold text-on-surface">
          {isEnglish ? 'Explore published property collections' : 'Explore las colecciones publicadas de propiedades'}
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {PUBLIC_COLLECTIONS.map((collection, index) => (
            <Link
              key={collection.id}
              className={index === 0
                ? 'rounded-xl bg-primary px-4 py-3 text-sm font-bold text-on-primary'
                : 'rounded-xl border border-primary/30 px-4 py-3 text-sm font-bold text-primary'}
              to={collection.routes[language]}
            >
              {collection.heading[language]}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

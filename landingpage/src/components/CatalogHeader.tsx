import { Link } from 'react-router-dom';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import type { SearchLocationOption } from '../utils/catalogSearch';

export interface CatalogHeaderProps {
  readonly onFilterChange?: (filter: string) => void;
  readonly activeFilter?: 'todas' | 'alquiler' | 'venta' | 'bodegas';
  readonly counts?: {
    readonly todas: number;
    readonly alquiler: number;
    readonly venta: number;
    readonly bodegas: number;
  };
  readonly locationOptions?: readonly SearchLocationOption[];
  readonly provinceOptions?: readonly SearchLocationOption[];
  readonly selectedProvince?: string;
  readonly selectedLocation?: string;
  readonly onProvinceChange?: (province: string) => void;
  readonly onLocationChange?: (location: string) => void;
  readonly className?: string;
}

export const CatalogHeader: React.FC<CatalogHeaderProps> = ({ 
  onFilterChange,
  activeFilter = 'todas',
  counts,
  provinceOptions = [],
  selectedProvince = 'todas',
  locationOptions = [],
  selectedLocation = 'todas',
  onProvinceChange,
  onLocationChange,
  className = '' 
}) => {
  const { isEnglish, localizePath } = useSiteLanguage();
  const filterOptions: Array<{ key: 'todas' | 'alquiler' | 'venta' | 'bodegas'; label: string }> = [
    { key: 'todas', label: isEnglish ? 'All' : 'Todas' },
    { key: 'alquiler', label: isEnglish ? 'Rent' : 'Alquiler' },
    { key: 'venta', label: isEnglish ? 'Sale' : 'Venta' },
    { key: 'bodegas', label: isEnglish ? 'Warehouses' : 'Bodegas' },
  ];

  return (
    <section className={`pt-32 pb-16 bg-surface dark:bg-slate-900 border-b border-surface-container ${className}`}>
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-extrabold tracking-tighter text-on-surface mb-6 font-headline">{isEnglish ? 'Private Property Catalog' : 'Catálogo Privado de Propiedades'}</h1>
            <p className="text-tertiary font-body text-lg md:text-xl leading-relaxed">{isEnglish ? 'Explore active rentals, sales and commercial opportunities with a cleaner, conversion-ready presentation.' : 'Explora alquileres, ventas y oportunidades comerciales activas con un formato claro y directo para convertir más rápido.'}</p>
          </div>
          
          <div className="flex gap-4">
            <button 
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-surface-container hover:border-primary text-on-surface font-semibold font-body bg-surface-container-lowest transition-all shadow-sm cursor-pointer"
              type="button"
              onClick={() => document.getElementById('catalog-province-filter')?.focus()}
              aria-controls="catalog-province-filter"
            >
              <span className="material-symbols-outlined text-xl">tune</span>
              {counts ? `${isEnglish ? 'Filters' : 'Filtros'} (${counts[activeFilter]})` : isEnglish ? 'Filters' : 'Filtros'}
            </button>
            <Link
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-bold font-body hover:bg-primary-container transition-colors shadow-md cursor-pointer"
              to={`${localizePath('/', '/en')}#contacto`}
            >
              {isEnglish ? 'Contact Advisor' : 'Contactar Asesor'}
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-12 cursor-default">
          {filterOptions.map((option) => {
            const isActive = activeFilter === option.key;
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => onFilterChange?.(option.key)}
                className={`px-5 py-2.5 rounded-full text-sm border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-surface-container text-on-surface font-semibold border-surface-container'
                    : 'bg-surface-container-lowest text-tertiary font-medium border-surface-container hover:bg-surface-container'
                }`}
              >
                {option.label}{counts ? ` (${counts[option.key]})` : ''}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <div className="flex flex-col gap-2">
            <label htmlFor="catalog-province-filter" className="text-sm font-semibold text-tertiary font-body">
              {isEnglish ? 'Province' : 'Provincia'}
            </label>
            <select
              id="catalog-province-filter"
              className="w-full px-4 py-3 rounded-xl border border-surface-container bg-surface-container-lowest text-on-surface font-medium font-body outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              value={selectedProvince || 'todas'}
              onChange={(event) => onProvinceChange?.(event.target.value)}
              aria-label={isEnglish ? 'Filter by province' : 'Filtrar por provincia'}
            >
              {provinceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="catalog-location-filter" className="text-sm font-semibold text-tertiary font-body">
              {isEnglish ? 'Zone / canton' : 'Zona / cantón'}
            </label>
          <select
            id="catalog-location-filter"
            className="w-full sm:w-auto min-w-64 px-4 py-3 rounded-xl border border-surface-container bg-surface-container-lowest text-on-surface font-medium font-body outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            value={selectedLocation || 'todas'}
            onChange={(event) => onLocationChange?.(event.target.value)}
            aria-label={isEnglish ? 'Filter by location' : 'Filtrar por ubicación'}
          >
            {locationOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CatalogHeader;

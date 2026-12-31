import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TopNavBar from '../components/TopNavBar';
import CatalogHeader from '../components/CatalogHeader';
import CatalogGrid from '../components/CatalogGrid';
import Footer from '../components/Footer';
import HerediaCollectionLinks from '../components/HerediaCollectionLinks';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import {
  buildLocationOptions,
  isCatalogCategoryFilter,
  matchesBudget,
  matchesSearchLocation,
} from '../utils/catalogSearch';
import type { PropertyCategoryFilter } from '../utils/catalogSearch';

export default function Catalog() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isEnglish } = useSiteLanguage();
  const { catalogProperties } = usePublishedCatalog();
  const [activeFilter, setActiveFilter] = useState<PropertyCategoryFilter>('todas');
  const selectedLocation = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('ubicacion')?.trim() ?? '';
  }, [location.search]);
  const selectedBudget = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('presupuesto')?.trim() ?? '';
  }, [location.search]);

  const locationOptions = useMemo(
    () => buildLocationOptions(catalogProperties, 'todas', isEnglish),
    [catalogProperties, isEnglish]
  );

  const updateQueryParam = (key: string, value: string) => {
    const params = new URLSearchParams(location.search);
    if (!value || value === 'todas') {
      params.delete(key);
    } else {
      params.set(key, value);
    }

    navigate({
      pathname: location.pathname,
      search: params.toString() ? `?${params.toString()}` : '',
    }, { replace: true });
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const requestedType = params.get('tipo')?.trim() ?? 'todas';
    setActiveFilter(isCatalogCategoryFilter(requestedType) ? requestedType : 'todas');
  }, [location.search]);

  const searchFilteredProperties = useMemo(
    () =>
      catalogProperties.filter(
        (property) => matchesSearchLocation(property, selectedLocation) && matchesBudget(property, selectedBudget)
      ),
    [catalogProperties, selectedBudget, selectedLocation]
  );

  const counts = useMemo(
    () => ({
      todas: searchFilteredProperties.length,
      alquiler: searchFilteredProperties.filter((property) => property.category === 'alquiler').length,
      venta: searchFilteredProperties.filter((property) => property.category === 'venta').length,
      bodegas: searchFilteredProperties.filter((property) => property.category === 'bodegas').length,
    }),
    [searchFilteredProperties]
  );

  const filteredProperties = useMemo(() => {
    const categoryFiltered = activeFilter === 'todas'
      ? searchFilteredProperties
      : searchFilteredProperties.filter((property) => property.category === activeFilter);

    return categoryFiltered;
  }, [activeFilter, searchFilteredProperties]);

  const hasSearchFilters = Boolean(
    (selectedLocation && selectedLocation !== 'todas') || (selectedBudget && selectedBudget !== 'todas')
  );

  return (
    <>
      <TopNavBar />
      <CatalogHeader
        activeFilter={activeFilter}
        counts={counts}
        locationOptions={locationOptions}
        selectedLocation={selectedLocation || 'todas'}
        onFilterChange={(filter) => {
          const nextFilter = isCatalogCategoryFilter(filter) ? filter : 'todas';
          setActiveFilter(nextFilter);
          updateQueryParam('tipo', nextFilter);
        }}
        onLocationChange={(nextLocation) => updateQueryParam('ubicacion', nextLocation)}
      />
      <CatalogGrid properties={filteredProperties} hasActiveSearchFilters={hasSearchFilters} />
      <HerediaCollectionLinks />
      <Footer />
    </>
  );
}

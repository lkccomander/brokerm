import { useMemo } from 'react';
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
  buildProvinceOptions,
  isCatalogCategoryFilter,
  matchesBudget,
  matchesSearchProvince,
  matchesSearchLocation,
} from '../utils/catalogSearch';
import type { PropertyCategoryFilter } from '../utils/catalogSearch';

export default function Catalog() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isEnglish } = useSiteLanguage();
  const { catalogProperties } = usePublishedCatalog();
  const activeFilter = useMemo<PropertyCategoryFilter>(() => {
    const params = new URLSearchParams(location.search);
    const requestedType = params.get('tipo')?.trim() ?? 'todas';
    return isCatalogCategoryFilter(requestedType) ? requestedType : 'todas';
  }, [location.search]);
  const selectedLocation = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('ubicacion')?.trim() ?? '';
  }, [location.search]);
  const selectedProvince = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('provincia')?.trim() ?? '';
  }, [location.search]);
  const selectedBudget = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('presupuesto')?.trim() ?? '';
  }, [location.search]);

  const locationOptions = useMemo(
    () => buildLocationOptions(catalogProperties, activeFilter, isEnglish, selectedProvince || 'todas'),
    [activeFilter, catalogProperties, isEnglish, selectedProvince]
  );
  const provinceOptions = useMemo(
    () => buildProvinceOptions(catalogProperties, activeFilter, isEnglish),
    [activeFilter, catalogProperties, isEnglish]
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

  const searchFilteredProperties = useMemo(
    () =>
      catalogProperties.filter(
        (property) =>
          matchesSearchProvince(property, selectedProvince)
          && matchesSearchLocation(property, selectedLocation)
          && matchesBudget(property, selectedBudget)
      ),
    [catalogProperties, selectedBudget, selectedLocation, selectedProvince]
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
    || (selectedProvince && selectedProvince !== 'todas')
  );

  const handleProvinceChange = (nextProvince: string) => {
    const params = new URLSearchParams(location.search);
    if (!nextProvince || nextProvince === 'todas') {
      params.delete('provincia');
    } else {
      params.set('provincia', nextProvince);
    }
    params.delete('ubicacion');
    navigate({
      pathname: location.pathname,
      search: params.toString() ? `?${params.toString()}` : '',
    }, { replace: true });
  };

  return (
    <>
      <TopNavBar />
      <CatalogHeader
        activeFilter={activeFilter}
        counts={counts}
        provinceOptions={provinceOptions}
        selectedProvince={selectedProvince || 'todas'}
        locationOptions={locationOptions}
        selectedLocation={selectedLocation || 'todas'}
        onProvinceChange={handleProvinceChange}
        onFilterChange={(filter) => {
          const nextFilter = isCatalogCategoryFilter(filter) ? filter : 'todas';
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

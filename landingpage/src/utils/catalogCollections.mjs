const HEREDIA_LOCATION = /(?:^|,\s*)(?:heredia|[^,]+\s+de\s+heredia)(?=\s*(?:,|$))/iu;
const APARTMENT_TITLE = /\bapartamentos?\b/iu;
const PUBLIC_CATEGORIES = new Set(['alquiler', 'venta', 'bodegas']);

export function selectPublicProperties(properties) {
  if (!Array.isArray(properties)) return [];

  const seenIds = new Set();
  return properties.filter((property) => {
    const id = typeof property?.id === 'string' ? property.id.trim() : '';
    if (!id || seenIds.has(id) || property.status !== 'disponible' || !PUBLIC_CATEGORIES.has(property.category)) {
      return false;
    }

    seenIds.add(id);
    return true;
  });
}

export function selectHerediaApartmentRentals(properties) {
  return selectPublicProperties(properties).filter((property) =>
    property.category === 'alquiler' &&
    typeof property.title === 'string' && APARTMENT_TITLE.test(property.title) &&
    typeof property.location === 'string' && HEREDIA_LOCATION.test(property.location)
  );
}

export function selectHerediaTwoBedroomRentals(properties) {
  return selectHerediaApartmentRentals(properties).filter((property) => property.beds === 2);
}

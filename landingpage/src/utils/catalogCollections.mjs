const HEREDIA_LOCATION = /(?:^|,\s*)(?:heredia|[^,]+\s+de\s+heredia)(?=\s*(?:,|$))/iu;
const APARTMENT_TITLE = /\bapartamentos?\b/iu;
const PUBLIC_CATEGORIES = new Set(['alquiler', 'venta', 'bodegas']);

const matchesPattern = (pattern, value) => {
  pattern.lastIndex = 0;
  const matched = pattern.test(value);
  pattern.lastIndex = 0;
  return matched;
};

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

export function selectCollectionProperties(properties, criteria = {}) {
  const {
    category,
    locationKey,
    locationPattern,
    titlePattern,
    beds,
  } = criteria;

  return selectPublicProperties(properties).filter((property) => {
    if (category && property.category !== category) {
      return false;
    }

    if (locationKey && property.searchLocationKey?.trim() !== locationKey) {
      return false;
    }

    if (locationPattern && (!property.location || !matchesPattern(locationPattern, property.location))) {
      return false;
    }

    if (titlePattern && (!property.title || !matchesPattern(titlePattern, property.title))) {
      return false;
    }

    return beds === undefined || property.beds === beds;
  });
}

export function selectHerediaApartmentRentals(properties) {
  return selectCollectionProperties(properties, {
    category: 'alquiler',
    titlePattern: APARTMENT_TITLE,
    locationPattern: HEREDIA_LOCATION,
  });
}

export function selectHerediaTwoBedroomRentals(properties) {
  return selectCollectionProperties(properties, {
    category: 'alquiler',
    titlePattern: APARTMENT_TITLE,
    locationPattern: HEREDIA_LOCATION,
    beds: 2,
  });
}

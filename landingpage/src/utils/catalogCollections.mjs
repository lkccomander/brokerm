const HEREDIA_LOCATION = /(?:^|,\s*)(?:heredia|[^,]+\s+de\s+heredia)(?=\s*(?:,|$))/iu;
const APARTMENT_TITLE = /\bapartamentos?\b/iu;
const PUBLIC_CATEGORIES = new Set(['alquiler', 'venta', 'bodegas']);
const normalizeLocationKey = (value) => String(value ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const PUBLIC_COLLECTIONS = [
  {
    id: 'heredia-house-sales',
    criteria: {
      category: 'venta',
      titlePattern: /\bcasas?\b/iu,
      locationPattern: HEREDIA_LOCATION,
    },
    routes: {
      es: '/venta/casas/heredia/',
      en: '/en/buy/houses/heredia/',
    },
    title: {
      es: 'Casas en venta en Heredia | Broker Mike',
      en: 'Houses for sale in Heredia | Broker Mike',
    },
    description: {
      es: 'Explore casas disponibles en venta en Heredia, Costa Rica, con Broker Mike.',
      en: 'Explore available houses for sale in Heredia, Costa Rica, with Broker Mike.',
    },
    heading: {
      es: 'Casas en venta en Heredia',
      en: 'Houses for sale in Heredia',
    },
    countLabel: {
      es: 'casas disponibles en venta',
      en: 'houses currently available for sale',
    },
    locationLabel: {
      es: 'en Heredia',
      en: 'in Heredia',
    },
    breadcrumbLabel: {
      es: 'Casas en venta en Heredia',
      en: 'Heredia homes for sale',
    },
  },
  {
    id: 'heredia-apartment-rentals',
    criteria: {
      category: 'alquiler',
      titlePattern: APARTMENT_TITLE,
      locationPattern: HEREDIA_LOCATION,
    },
    routes: {
      es: '/alquiler/apartamentos/heredia/',
      en: '/en/rent/apartments/heredia/',
    },
    title: {
      es: 'Apartamentos en alquiler en Heredia | Broker Mike',
      en: 'Apartments for rent in Heredia | Broker Mike',
    },
    description: {
      es: 'Compare apartamentos disponibles en alquiler en Heredia, Costa Rica, con Broker Mike.',
      en: 'Compare available apartments for rent in Heredia, Costa Rica, with Broker Mike.',
    },
    heading: {
      es: 'Apartamentos en alquiler en Heredia',
      en: 'Apartments for rent in Heredia',
    },
    countLabel: {
      es: 'apartamentos disponibles',
      en: 'currently available apartments',
    },
    locationLabel: {
      es: 'en Heredia',
      en: 'in Heredia',
    },
    breadcrumbLabel: {
      es: 'Alquileres en Heredia',
      en: 'Heredia rentals',
    },
  },
  {
    id: 'san-jose-apartment-rentals',
    criteria: {
      category: 'alquiler',
      locationKey: 'san-jose',
      titlePattern: APARTMENT_TITLE,
    },
    routes: {
      es: '/alquiler/apartamentos/san-jose/',
      en: '/en/rent/apartments/san-jose/',
    },
    title: {
      es: 'Apartamentos en alquiler en San José | Broker Mike',
      en: 'Apartments for rent in San Jose | Broker Mike',
    },
    description: {
      es: 'Compare apartamentos disponibles en alquiler agrupados en San José, Costa Rica, con Broker Mike.',
      en: 'Compare available apartments for rent grouped in San Jose, Costa Rica, with Broker Mike.',
    },
    heading: {
      es: 'Apartamentos en alquiler en San José',
      en: 'Apartments for rent in San Jose',
    },
    countLabel: {
      es: 'apartamentos disponibles',
      en: 'currently available apartments',
    },
    locationLabel: {
      es: 'agrupados en San José',
      en: 'grouped in San Jose',
    },
    breadcrumbLabel: {
      es: 'Alquileres en San José',
      en: 'San Jose rentals',
    },
  },
  {
    id: 'heredia-two-bedroom-rentals',
    criteria: {
      category: 'alquiler',
      titlePattern: APARTMENT_TITLE,
      locationPattern: HEREDIA_LOCATION,
      beds: 2,
    },
    routes: {
      es: '/alquiler/apartamentos/heredia/2-habitaciones/',
      en: '/en/rent/apartments/heredia/2-bedrooms/',
    },
    title: {
      es: 'Apartamentos de 2 habitaciones en alquiler en Heredia | Broker Mike',
      en: 'Two-bedroom apartments for rent in Heredia | Broker Mike',
    },
    description: {
      es: 'Compare apartamentos disponibles de 2 habitaciones en alquiler en Heredia, Costa Rica, con Broker Mike.',
      en: 'Compare available two-bedroom apartments for rent in Heredia, Costa Rica, with Broker Mike.',
    },
    heading: {
      es: 'Apartamentos en alquiler en Heredia con 2 habitaciones',
      en: 'Two-bedroom apartments for rent in Heredia',
    },
    countLabel: {
      es: 'apartamentos disponibles de 2 habitaciones',
      en: 'currently available two-bedroom apartments',
    },
    locationLabel: {
      es: 'en Heredia',
      en: 'in Heredia',
    },
    breadcrumbLabel: {
      es: 'Alquileres en Heredia',
      en: 'Heredia rentals',
    },
  },
];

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
  const normalizedLocationKey = locationKey ? normalizeLocationKey(locationKey) : '';

  return selectPublicProperties(properties).filter((property) => {
    if (category && property.category !== category) {
      return false;
    }

    if (normalizedLocationKey && normalizeLocationKey(property.searchLocationKey) !== normalizedLocationKey) {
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

export function getPublicCollection(collectionId) {
  return PUBLIC_COLLECTIONS.find((collection) => collection.id === collectionId);
}

export function getPublicCollectionByPath(pathname) {
  return PUBLIC_COLLECTIONS.find((collection) => Object.values(collection.routes).includes(pathname));
}

export function getBestPublicCollectionForProperty(property) {
  return PUBLIC_COLLECTIONS
    .filter((collection) => selectCollectionProperties([property], collection.criteria).some((item) => item.id === property?.id))
    .sort((left, right) => Object.keys(right.criteria).length - Object.keys(left.criteria).length)[0];
}

export function selectRegisteredCollection(properties, collectionId) {
  const collection = getPublicCollection(collectionId);
  return collection ? selectCollectionProperties(properties, collection.criteria) : [];
}

export function selectHerediaApartmentRentals(properties) {
  return selectRegisteredCollection(properties, 'heredia-apartment-rentals');
}

export function selectHerediaTwoBedroomRentals(properties) {
  return selectRegisteredCollection(properties, 'heredia-two-bedroom-rentals');
}

import { getExplicitPriceCurrency, getPropertyPriceDisplay } from './catalogPricing.mjs';

const DEFAULT_BASE_URL = 'https://www.brokermikecr.com';

export const getLocalizedProperty = (property, language = 'es') => ({
  title: language === 'en' ? property.translations?.en?.title ?? property.title : property.title,
  location: language === 'en' ? property.translations?.en?.location ?? property.location : property.location,
  price: getPropertyPriceDisplay(property, language === 'en'),
  details: language === 'en' ? property.translations?.en?.details ?? property.details : property.details,
});

export const getPropertyPath = (propertyId, language = 'es') => (
  language === 'en' ? `/en/properties/${propertyId}/` : `/propiedades/${propertyId}/`
);

export const getPropertySeoData = (property, language = 'es') => {
  const item = getLocalizedProperty(property, language);
  const isEnglish = language === 'en';
  const categoryLabel = property.category === 'venta'
    ? (isEnglish ? 'For sale' : 'En venta')
    : property.category === 'bodegas'
      ? (isEnglish ? 'Commercial property' : 'Propiedad comercial')
      : (isEnglish ? 'For rent' : 'En alquiler');
  const facts = [
    property.beds > 0 ? `${property.beds} ${isEnglish ? 'bedrooms' : 'habitaciones'}` : '',
    property.baths > 0 ? `${property.baths} ${isEnglish ? 'bathrooms' : 'baños'}` : '',
  ].filter(Boolean);
  const factsText = facts.length > 0
    ? `${facts.join(isEnglish ? ' and ' : ' y ')}.`
    : '';
  const locationText = isEnglish ? `in ${item.location}` : `en ${item.location}`;
  const description = [
    `${item.title} — ${categoryLabel} ${locationText}.`,
    `${item.price ?? (isEnglish ? 'Price on request' : 'Consultar precio')}.`,
    factsText,
  ].filter(Boolean).join(' ');

  return {
    ...item,
    description,
    path: getPropertyPath(property.id, language),
  };
};

export const getPropertyJsonLd = (property, language = 'es', baseUrl = DEFAULT_BASE_URL) => {
  const item = getPropertySeoData(property, language);
  const url = `${baseUrl}${item.path}`;
  const currency = getExplicitPriceCurrency(property);
  const hasNumericOffer = currency && Number.isFinite(property.price) && property.price > 0;
  const listing = {
    '@type': 'RealEstateListing',
    '@id': `${url}#listing`,
    url,
    name: item.title,
    description: item.description,
    image: property.image ? [property.image] : undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: item.location,
      addressCountry: 'CR',
    },
    numberOfRooms: property.beds > 0 ? property.beds : undefined,
    numberOfBathroomsTotal: property.baths > 0 ? property.baths : undefined,
    offers: hasNumericOffer ? {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: currency,
      availability: property.status === 'disponible' ? 'https://schema.org/InStock' : undefined,
      url,
    } : undefined,
    seller: {
      '@type': 'RealEstateAgent',
      name: 'Broker Mike',
      url: baseUrl,
    },
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Broker Mike', item: `${baseUrl}/` },
          { '@type': 'ListItem', position: 2, name: item.title, item: url },
        ],
      },
      listing,
    ],
  };
};

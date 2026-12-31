import type { Property } from '../types';

type PropertyLanguage = 'es' | 'en';

export function getLocalizedProperty(property: Property, language?: PropertyLanguage): {
  title: string;
  location: string;
  price: string;
  details?: string[];
};

export function getPropertyPath(propertyId: string, language?: PropertyLanguage): string;

export function getPropertySeoData(property: Property, language?: PropertyLanguage): {
  title: string;
  location: string;
  price: string;
  details?: string[];
  description: string;
  path: string;
};

export function getPropertyJsonLd(
  property: Property,
  language?: PropertyLanguage,
  baseUrl?: string,
): Record<string, unknown>;

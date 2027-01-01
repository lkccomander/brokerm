import type { Property } from '../types';

export interface CollectionCriteria {
  category?: Property['category'];
  locationKey?: string;
  locationPattern?: RegExp;
  titlePattern?: RegExp;
  beds?: number;
}

export type CollectionLanguage = 'es' | 'en';

export interface PublishedCollection {
  id: string;
  criteria: CollectionCriteria;
  routes: Record<CollectionLanguage, string>;
  title: Record<CollectionLanguage, string>;
  description: Record<CollectionLanguage, string>;
  heading: Record<CollectionLanguage, string>;
  countLabel: Record<CollectionLanguage, string>;
  locationLabel: Record<CollectionLanguage, string>;
  breadcrumbLabel: Record<CollectionLanguage, string>;
}

export const PUBLIC_COLLECTIONS: readonly PublishedCollection[];
export function selectPublicProperties(properties: readonly Property[]): Property[];
export function selectCollectionProperties(properties: readonly Property[], criteria?: CollectionCriteria): Property[];
export function getPublicCollection(collectionId: string): PublishedCollection | undefined;
export function getPublicCollectionByPath(pathname: string): PublishedCollection | undefined;
export function getBestPublicCollectionForProperty(property: Property): PublishedCollection | undefined;
export function selectRegisteredCollection(properties: readonly Property[], collectionId: string): Property[];
export function selectHerediaApartmentRentals(properties: readonly Property[]): Property[];
export function selectHerediaTwoBedroomRentals(properties: readonly Property[]): Property[];

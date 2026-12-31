import type { Property } from '../types';

export interface CollectionCriteria {
  category?: Property['category'];
  locationKey?: string;
  locationPattern?: RegExp;
  titlePattern?: RegExp;
  beds?: number;
}

export function selectPublicProperties(properties: readonly Property[]): Property[];
export function selectCollectionProperties(properties: readonly Property[], criteria?: CollectionCriteria): Property[];
export function selectHerediaApartmentRentals(properties: readonly Property[]): Property[];
export function selectHerediaTwoBedroomRentals(properties: readonly Property[]): Property[];

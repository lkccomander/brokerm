import type { Property } from '../types';

export function getExplicitPriceCurrency(property: Pick<Property, 'priceLabel'>): 'CRC' | 'USD' | null;
export function getPropertyPriceDisplay(property: Property, isEnglish?: boolean): string;

import assert from 'node:assert/strict';
import test from 'node:test';
import { getExplicitPriceCurrency, getPropertyPriceDisplay } from '../src/utils/catalogPricing.mjs';

test('currency is recognized only from an explicit, unambiguous label', () => {
  assert.equal(getExplicitPriceCurrency({ priceLabel: '₡500 000 / mes' }), 'CRC');
  assert.equal(getExplicitPriceCurrency({ priceLabel: '$1,000 USD / month' }), 'USD');
  assert.equal(getExplicitPriceCurrency({ priceLabel: '500 000 / mes' }), null);
  assert.equal(getExplicitPriceCurrency({ priceLabel: '₡500 000 / $1,000' }), null);
});

test('unverified numeric prices are hidden and request prices are localized', () => {
  assert.equal(getPropertyPriceDisplay({ price: 500000, priceLabel: '500 000 / mes' }), 'Consultar precio / mes');
  assert.equal(getPropertyPriceDisplay({ price: 800, priceLabel: '800' }, true), 'Price on request');
  assert.equal(getPropertyPriceDisplay({ price: 0, priceLabel: 'Consultar precio / mes' }, true), 'Price on request / month');
});

test('translated price labels are used only when their currency agrees with the source', () => {
  const property = {
    price: 1000,
    priceLabel: '$1,000 USD / mes',
    translations: { en: { priceLabel: '$1,000 USD / month' } },
  };
  assert.equal(getPropertyPriceDisplay(property, true), '$1,000 USD / month');
  property.translations.en.priceLabel = '₡1,000 CRC / month';
  assert.equal(getPropertyPriceDisplay(property, true), '$1,000 USD / mes');
});

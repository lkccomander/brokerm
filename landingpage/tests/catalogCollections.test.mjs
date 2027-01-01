import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PUBLIC_COLLECTIONS,
  getPublicCollectionByPath,
  selectCollectionProperties,
  selectRegisteredCollection,
  selectHerediaApartmentRentals,
  selectHerediaTwoBedroomRentals,
  selectPublicProperties,
} from '../src/utils/catalogCollections.mjs';

const listing = (overrides = {}) => ({
  id: 'prop-1',
  title: 'Apartamento en Heredia',
  location: 'San Pablo de Heredia, Heredia',
  category: 'alquiler',
  status: 'disponible',
  beds: 2,
  ...overrides,
});

test('public selection requires a known category and confirmed available status, and deduplicates IDs', () => {
  const selected = selectPublicProperties([
    listing(),
    listing({ title: 'duplicate ID' }),
    listing({ id: 'prop-2', status: 'rentada' }),
    listing({ id: 'prop-3', status: undefined }),
    listing({ id: 'prop-4', category: undefined }),
  ]);

  assert.deepEqual(selected.map((property) => property.id), ['prop-1']);
});

test('generic collection selection supports operation, location, type and bedroom criteria', () => {
  const selected = selectCollectionProperties([
    listing({ id: 'prop-1', searchLocationKey: 'heredia' }),
    listing({ id: 'prop-2', searchLocationKey: 'heredia', beds: 1 }),
    listing({ id: 'prop-3', searchLocationKey: 'san-jose' }),
    listing({ id: 'prop-4', searchLocationKey: 'heredia', title: 'Casa en Heredia' }),
    listing({ id: 'prop-5', searchLocationKey: 'heredia', category: 'venta' }),
  ], {
    category: 'alquiler',
    locationKey: 'heredia',
    titlePattern: /\bapartamentos?\b/iu,
    beds: 2,
  });

  assert.deepEqual(selected.map((property) => property.id), ['prop-1']);
});

test('collection location keys normalize case and accents', () => {
  const selected = selectCollectionProperties([
    listing({ id: 'prop-1', location: 'Torres de la Colina, Escazú, San José', searchLocationKey: 'Escazu' }),
  ], { locationKey: 'escazu' });

  assert.deepEqual(selected.map((property) => property.id), ['prop-1']);
});

test('Heredia collection requires an explicit province marker in location and an apartment title', () => {
  const selected = selectHerediaApartmentRentals([
    listing(),
    listing({ id: 'prop-2', location: 'Heredia, BeCariari (Real Cariari)' }),
    listing({ id: 'prop-3', location: 'Torres de Heredia (Khaya Ruta 1)', searchLocationKey: 'heredia' }),
    listing({ id: 'prop-4', location: 'Núcleo Sábana, San José', searchLocationKey: 'heredia' }),
    listing({ id: 'prop-5', title: 'Casa en Heredia' }),
    listing({ id: 'prop-6', category: 'venta' }),
  ]);

  assert.deepEqual(selected.map((property) => property.id), ['prop-1', 'prop-2']);
});

test('two-bedroom collection uses beds exactly equal to 2', () => {
  const selected = selectHerediaTwoBedroomRentals([
    listing({ id: 'prop-1', beds: 2 }),
    listing({ id: 'prop-2', beds: 1 }),
    listing({ id: 'prop-3', beds: 0 }),
  ]);

  assert.deepEqual(selected.map((property) => property.id), ['prop-1']);
});

test('published collection registry keeps bilingual routes and shared selection criteria together', () => {
  assert.equal(PUBLIC_COLLECTIONS.length, 3);
  const twoBedrooms = getPublicCollectionByPath('/en/rent/apartments/heredia/2-bedrooms/');
  assert.equal(twoBedrooms?.id, 'heredia-two-bedroom-rentals');
  assert.deepEqual(
    selectRegisteredCollection([listing(), listing({ id: 'prop-2', beds: 1 })], twoBedrooms.id).map((property) => property.id),
    ['prop-1'],
  );
});

test('San Jose apartment rentals use the confirmed broad location key', () => {
  const sanJose = getPublicCollectionByPath('/alquiler/apartamentos/san-jose/');
  assert.equal(sanJose?.id, 'san-jose-apartment-rentals');
  assert.deepEqual(
    selectRegisteredCollection([
      listing({ id: 'prop-1', location: 'Torres de la Colina, Escazú, San José', searchLocationKey: 'san-jose' }),
      listing({ id: 'prop-2', location: 'San Juan de Dios, Desamparados, San José', searchLocationKey: 'san-jose' }),
      listing({ id: 'prop-3', location: 'Torres de Heredia, Heredia', searchLocationKey: 'heredia' }),
      listing({ id: 'prop-4', title: 'Casa en San José', searchLocationKey: 'san-jose' }),
    ], sanJose.id).map((property) => property.id),
    ['prop-1', 'prop-2'],
  );
});

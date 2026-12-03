import test from 'node:test';
import assert from 'node:assert/strict';
import { filterAndSortBooks } from '../src/js/bookFilters.js';
import { getFavorites, toggleFavorite, isFavorite } from '../src/js/favorites.js';

const sample = [
  { id: 'openlibrary:1', title: 'Zeta', genres: ['Science Fiction'] },
  { id: 'gutenberg:2', title: 'Alpha', genres: ['Fantasy'] },
  { id: 'openlibrary:3', title: 'Beta', genres: ['Fantasy', 'Adventure'] },
];

test('sorts books A–Z without modifying the input array', () => {
  const original = [...sample];
  assert.deepEqual(filterAndSortBooks(sample, 'all', 'title-asc').map((b) => b.title), ['Alpha', 'Beta', 'Zeta']);
  assert.deepEqual(sample, original);
});

test('sorts books Z–A', () => {
  assert.deepEqual(filterAndSortBooks(sample, 'all', 'title-desc').map((b) => b.title), ['Zeta', 'Beta', 'Alpha']);
});

test('filters genres case-insensitively', () => {
  assert.deepEqual(filterAndSortBooks(sample, 'fantasy').map((b) => b.title), ['Alpha', 'Beta']);
});

test('favorites persist, deduplicate, and can be removed', () => {
  const storage = new Map();
  globalThis.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
  assert.equal(toggleFavorite(sample[0]), true);
  assert.equal(isFavorite(sample[0].id), true);
  assert.equal(getFavorites().length, 1);
  assert.equal(toggleFavorite(sample[0]), false);
  assert.equal(getFavorites().length, 0);
});

test('corrupt favorites JSON does not break application', () => {
  globalThis.localStorage = { getItem: () => '{garbled', setItem: () => {} };
  assert.deepEqual(getFavorites(), []);
});

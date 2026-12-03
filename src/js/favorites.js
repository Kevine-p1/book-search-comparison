const KEY = 'book-search-comparison-favorites-v1';

export function getFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((book) => book && typeof book.id === 'string') : [];
  } catch {
    return [];
  }
}

export function isFavorite(id) {
  return getFavorites().some((book) => book.id === id);
}

export function toggleFavorite(book) {
  const current = getFavorites();
  const exists = current.some((item) => item.id === book.id);
  const updated = exists ? current.filter((item) => item.id !== book.id) : [...current, book];
  try {
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch {
    throw new Error('Could not save favorites in this browser. Check storage permissions.');
  }
  return !exists;
}

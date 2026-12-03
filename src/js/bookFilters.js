export function filterAndSortBooks(books, genre = 'all', sort = 'default') {
  let results = [...books];
  if (genre !== 'all') {
    const needle = genre.toLowerCase().replaceAll('_', ' ');
    results = results.filter((book) => book.genres.some((subject) => subject.toLowerCase().includes(needle)));
  }
  if (sort === 'title-asc' || sort === 'title-desc') {
    results.sort((a, b) => a.title.localeCompare(b.title) * (sort === 'title-desc' ? -1 : 1));
  }
  return results;
}

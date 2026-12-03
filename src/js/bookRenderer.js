import { isFavorite } from './favorites.js';

const placeholder = '/images/book-placeholder.svg';
const allowedUrl = (value) => {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
};

function line(tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

export function createBookCard(book, onFavoriteChange) {
  const card = document.createElement('article');
  card.className = 'book-card';
  const image = document.createElement('img');
  image.src = allowedUrl(book.cover) || placeholder;
  image.alt = `Cover of ${book.title}`;
  image.loading = 'lazy';
  image.addEventListener('error', () => { if (!image.src.endsWith('book-placeholder.svg')) image.src = placeholder; });

  const source = line('span', book.source, 'book-source');
  const title = line('h3', book.title);
  const author = line('p', book.authors);
  const year = line('p', book.year ? `Published: ${book.year}` : 'Publication year unavailable');
  const actionRow = document.createElement('div');
  actionRow.className = 'book-actions';
  const favorite = document.createElement('button');
  favorite.type = 'button';
  favorite.className = 'favorite-button';
  const refreshFavorite = () => {
    const saved = isFavorite(book.id);
    favorite.textContent = saved ? '♥ Saved' : '♡ Save';
    favorite.setAttribute('aria-pressed', String(saved));
    favorite.setAttribute('aria-label', `${saved ? 'Remove' : 'Add'} ${book.title} ${saved ? 'from' : 'to'} favorites`);
  };
  refreshFavorite();
  favorite.addEventListener('click', () => onFavoriteChange(book));
  const details = document.createElement('details');
  details.className = 'book-details';
  const summary = line('summary', 'More details');
  const description = line('p', book.description || 'A description was not provided by this source.');
  const genreText = book.genres.length ? book.genres.slice(0, 4).join(' · ') : 'Genre information unavailable';
  const genres = line('p', `Genres/subjects: ${genreText}`);
  const language = line('p', book.language ? `Language: ${book.language}` : 'Language unavailable');
  const access = line('p', book.readingUrl ? 'Online reading or preview link available.' : 'No online reading option provided by this source.', 'access-message');
  details.append(summary, description, genres, language, access);
  const readingUrl = allowedUrl(book.readingUrl);
  if (readingUrl) {
    const readLink = document.createElement('a');
    readLink.href = readingUrl;
    readLink.target = '_blank';
    readLink.rel = 'noopener noreferrer';
    readLink.textContent = book.readingLabel || 'View reading option';
    details.append(readLink);
  }
  const detailsUrl = allowedUrl(book.detailsUrl);
  if (detailsUrl) {
    const detailLink = document.createElement('a');
    detailLink.href = detailsUrl;
    detailLink.target = '_blank';
    detailLink.rel = 'noopener noreferrer';
    detailLink.textContent = 'View source record';
    details.append(detailLink);
  }
  actionRow.append(favorite);
  card.append(image, source, title, author, year, actionRow, details);
  return { card, refreshFavorite };
}

export function renderBooks(container, books, onFavoriteChange, emptyMessage = 'No books found. Try another title or genre.') {
  container.replaceChildren();
  if (!books.length) {
    container.append(line('p', emptyMessage, 'empty-message'));
    return;
  }
  const fragment = document.createDocumentFragment();
  books.forEach((book) => fragment.append(createBookCard(book, onFavoriteChange).card));
  container.append(fragment);
}

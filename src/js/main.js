import '../css/style.css';
import { searchAllBooks } from './bookApi.js';
import { filterAndSortBooks } from './bookFilters.js';
import { renderBooks } from './bookRenderer.js';
import { getFavorites, toggleFavorite } from './favorites.js';

const form = document.querySelector('#search-form');
const input = document.querySelector('#book-search');
const results = document.querySelector('#book-results');
const favorites = document.querySelector('#favorite-books');
const sortControl = document.querySelector('#sort-books');
const genreControl = document.querySelector('#genre-filter');
const status = document.querySelector('#search-status');
const genreButtons = document.querySelectorAll('[data-genre]');
let currentBooks = [];
let requestId = 0;

function showStatus(message, kind = '') {
  status.textContent = message;
  status.dataset.kind = kind;
}

function updateFavorites() {
  renderBooks(favorites, getFavorites(), onFavoriteChange, 'No favorites saved yet. Select ♡ Save on any book.');
}

function onFavoriteChange(book) {
  try {
    const added = toggleFavorite(book);
    showStatus(`${book.title} ${added ? 'added to' : 'removed from'} favorites.`, 'success');
    displayBooks();
    updateFavorites();
  } catch (error) {
    showStatus(error.message, 'error');
  }
}

function displayBooks() {
  const visible = filterAndSortBooks(currentBooks, genreControl.value, sortControl.value);
  renderBooks(results, visible, onFavoriteChange, 'No matching books. Try another title or choose a different genre.');
  const count = visible.length;
  document.querySelector('#results-title').textContent = `Explore Books (${count})`;
}

async function loadBooks(query, mode = 'title') {
  const id = ++requestId;
  genreControl.value = 'all';
  sortControl.value = 'default';
  genreButtons.forEach((button) => button.setAttribute('aria-pressed', String(mode === 'genre' && button.dataset.genre === query)));
  results.replaceChildren();
  showStatus(`Searching for ${query.replaceAll('_', ' ')}…`, 'loading');
  try {
    const { books, warnings, sources } = await searchAllBooks(query, mode);
    if (id !== requestId) return;
    currentBooks = books;
    displayBooks();
    const intro = `${books.length} results from ${sources.join(' and ')}.`;
    showStatus(warnings.length ? `${intro} ${warnings.join(' ')}` : intro, warnings.length ? 'warning' : 'success');
  } catch (error) {
    if (id !== requestId) return;
    currentBooks = [];
    displayBooks();
    showStatus(error.message || 'Unable to load books. Please try again.', 'error');
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (title) loadBooks(title);
});

genreButtons.forEach((button) => button.addEventListener('click', () => {
  input.value = '';
  loadBooks(button.dataset.genre.replaceAll('_', ' '), 'genre');
}));
sortControl.addEventListener('change', displayBooks);
genreControl.addEventListener('change', displayBooks);

updateFavorites();
loadBooks('Harry Potter');

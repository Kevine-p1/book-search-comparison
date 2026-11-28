import '../css/style.css';
import { searchOpenLibrary } from './bookApi.js';
import { renderBooks } from './bookRenderer.js';

async function loadBooks(title) {
  const container = document.querySelector('#book-results');
  container.textContent = 'Loading books...';

  try {
    const books = await searchOpenLibrary(title);
    renderBooks(books);
  } catch (error) {
    console.error('Error loading books:', error);
    container.textContent = 'Unable to load books. Please try again.';
  }
}

document.querySelector('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();

  const title = document.querySelector('#book-search').value.trim();

  if (title) {
    loadBooks(title);
  }
});

loadBooks('Harry Potter');

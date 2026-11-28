
export function renderBooks(books) {
  const container = document.querySelector('#book-results');
  container.innerHTML = '';

  if (books.length === 0) {
    container.textContent = 'No books found. Try another title.';
    return;
  }

  books.forEach((book) => {
    const card = document.createElement('article');
    card.classList.add('book-card');

    const image = document.createElement('img');
    image.src = book.cover_i
      ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
      : '/images/book-placeholder.svg';
    image.alt = `Cover of ${book.title}`;
    image.loading = 'lazy';

    const title = document.createElement('h3');
    title.textContent = book.title || 'Untitled';

    const author = document.createElement('p');
    author.textContent = book.author_name?.join(', ') || 'Unknown author';

    const year = document.createElement('p');
    year.textContent = book.first_publish_year || 'Year unavailable';

    const source = document.createElement('span');
    source.classList.add('book-source');
    source.textContent = 'Open Library';

    card.append(image, title, author, year, source);
    container.appendChild(card);
  });
}

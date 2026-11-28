
const OPEN_LIBRARY_URL = 'https://openlibrary.org/search.json';

export async function searchOpenLibrary(title) {
  const params = new URLSearchParams({
    title: title,
    limit: '12',
    fields: 'key,title,author_name,first_publish_year,cover_i,subject'
  });

  const response = await fetch(`${OPEN_LIBRARY_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Open Library request failed: ${response.status}`);
  }

  const data = await response.json();

  return data.docs;
}


const GOOGLE_BOOKS_URL = 'https://www.googleapis.com/books/v1/volumes';

export async function searchGoogleBooks(title) {
  const params = new URLSearchParams({
    q: `intitle:${title}`,
    maxResults: '12'
  });

  const response = await fetch(`${GOOGLE_BOOKS_URL}?${params}`);

 if (!response.ok) {
  const errorDetails = await response.text();
  console.error('Google Books API response:', errorDetails);

  throw new Error(`Google Books request failed: ${response.status}`);
}

  const data = await response.json();

  return data.items || [];
}


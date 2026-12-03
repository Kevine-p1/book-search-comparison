const OPEN_LIBRARY = 'https://openlibrary.org/search.json';
const GUTENDEX = 'https://gutendex.com/books';
const GOOGLE_BOOKS = 'https://www.googleapis.com/books/v1/volumes';
const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY?.trim();
const LIMIT = 12;

async function requestJson(url, source, signal) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`${source} returned HTTP ${response.status}`);
  }

  return response.json();
}

const clean = (value, fallback = '') => String(value ?? fallback).trim();
const asArray = (value) => Array.isArray(value) ? value : [];

function normalizeOpenLibrary(item) {
  return {
    id: `openlibrary:${item.key}`,
    source: 'Open Library',
    title: clean(item.title, 'Untitled'),
    authors: asArray(item.author_name).join(', ') || 'Unknown author',
    year: item.first_publish_year || null,
    genres: asArray(item.subject).slice(0, 12),
    cover: item.cover_i ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg` : '',
    description: '',
    detailsUrl: item.key ? `https://openlibrary.org${item.key}` : '',
    readingUrl: '',
    readingLabel: '',
    language: asArray(item.language).slice(0, 3).join(', '),
  };
}

function normalizeGutendex(item) {
  const formats = item.formats || {};
  const readable = Object.entries(formats).find(([mime, url]) =>
    (mime.includes('text/html') || mime.includes('application/epub+zip') || mime.includes('text/plain'))
    && typeof url === 'string' && url.startsWith('https://')
  );
  return {
    id: `gutenberg:${item.id}`,
    source: 'Project Gutenberg',
    title: clean(item.title, 'Untitled'),
    authors: asArray(item.authors).map((author) => author.name).filter(Boolean).join(', ') || 'Unknown author',
    year: null,
    genres: asArray(item.subjects).slice(0, 12),
    cover: formats['image/jpeg'] || '',
    description: '',
    detailsUrl: `https://www.gutenberg.org/ebooks/${item.id}`,
    readingUrl: readable?.[1] || '',
    readingLabel: readable ? 'Read or download free book' : '',
    language: asArray(item.languages).join(', '),
  };
}

function normalizeGoogle(item) {
  const info = item.volumeInfo || {};
  const access = item.accessInfo || {};
  const preview = info.previewLink || '';
  return {
    id: `google:${item.id}`,
    source: 'Google Books',
    title: clean(info.title, 'Untitled'),
    authors: asArray(info.authors).join(', ') || 'Unknown author',
    year: info.publishedDate ? info.publishedDate.slice(0, 4) : null,
    genres: asArray(info.categories),
    cover: info.imageLinks?.thumbnail?.replace('http://', 'https://') || '',
    description: clean(info.description),
    detailsUrl: info.infoLink || '',
    readingUrl: preview,
    readingLabel: preview ? (access.viewability === 'ALL_PAGES' ? 'Read online' : 'Preview book') : '',
    language: info.language || '',
  };
}

export async function searchOpenLibrary(query, mode = 'title') {
  const params = new URLSearchParams({
    [mode === 'genre' ? 'subject' : 'title']: query,
    limit: String(LIMIT),
    fields: 'key,title,author_name,first_publish_year,cover_i,subject,language',
  });
  const data = await requestJson(`${OPEN_LIBRARY}?${params}`, 'Open Library');
  return asArray(data.docs).map(normalizeOpenLibrary);
}

export async function searchGutendex(query, mode = 'title') {
  const params = new URLSearchParams({
    [mode === 'genre' ? 'topic' : 'search']: query
  });

  const signal = AbortSignal.timeout(6000);

  const data = await requestJson(
    `${GUTENDEX}?${params}`,
    'Project Gutenberg',
    signal
  );

  return asArray(data.results)
    .slice(0, LIMIT)
    .map(normalizeGutendex);
}

export async function searchGoogleBooks(query, mode = 'title') {
  if (!GOOGLE_KEY) return [];
  const params = new URLSearchParams({
    q: `${mode === 'genre' ? 'subject' : 'intitle'}:${query}`,
    maxResults: String(LIMIT),
    key: GOOGLE_KEY,
  });
  const data = await requestJson(`${GOOGLE_BOOKS}?${params}`, 'Google Books');
  return asArray(data.items).map(normalizeGoogle);
}


export async function searchAllBooks(query, mode = 'title', onUpdate = () => {}) {
  const books = [];
  const warnings = [];

  const sources = [
    ['Open Library', () => searchOpenLibrary(query, mode)],
    ['Project Gutenberg', () => searchGutendex(query, mode)]
  ];

  if (GOOGLE_KEY) {
    sources.push(['Google Books', () => searchGoogleBooks(query, mode)]);
  }

  const requests = sources.map(async ([name, search]) => {
    try {
      const results = await search();

      books.push(...results);

      // Display results as each API finishes.
      onUpdate([...books], name);
    } catch (error) {
      console.warn(`${name} failed:`, error);
      warnings.push(`${name} is temporarily unavailable.`);
    }
  });

  await Promise.all(requests);

  if (warnings.length === sources.length) {
    throw new Error('No book services are available right now.');
  }

  return {
    books,
    warnings,
    sources: sources.map(([name]) => name)
  };
}
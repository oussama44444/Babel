import axios from 'axios';

export async function getBooks() {
  const res = await axios.get('https://babelbackend.vercel.app/books');
  return res.data.data;
}

export async function getModulesByBook(bookId) {
  if (!bookId) return [];
  const res = await axios.get(`https://babelbackend.vercel.app/modules/book/${bookId}`);
  return res.data.data;
}

import API_URL from '../params'

const fetchJson = async (url, options = {}) => {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

const getUserToken = () => localStorage.getItem('user_token');
const getAdminToken = () =>  localStorage.getItem('admin_token');

const BookService = {
  getFreeBooks: (page = 1, limit = 10) => fetchJson(`${API_URL}/books/free-books?page=${page}&limit=${limit}`),
  getFeaturedBooks: () => fetchJson(`${API_URL}/books/featured`),
  searchBooks: (query) => fetchJson(`${API_URL}/books/search?q=${encodeURIComponent(query)}`),
  getBooksBySubject: (subjectId, options = {}) => {
    const page = options.page || 1;
    const limit = options.limit || 12;
    return fetchJson(`${API_URL}/books/subject/${subjectId}?page=${page}&limit=${limit}`);
  },
  getAllBooks: (page = 1, searchTerm = "") => {
    let url = `${API_URL}/books?page=${page}`;
    if (searchTerm) {
      url += `&search=${encodeURIComponent(searchTerm)}`;
    }
    return fetchJson(url);
  },
  getAllBooksAdmin: (page = 1, searchTerm = "") => {
    let url = `${API_URL}/books/admin?page=${page}`;
    if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
    return fetchJson(url, {
      headers: { Authorization: `Bearer ${getAdminToken()}` }
    });
  },
  getBookById: (bookId) => fetchJson(`${API_URL}/books/${bookId}`, {
    headers: { Authorization: `Bearer ${getUserToken()}` }
  }),
  getBookVideos: (bookId) => fetchJson(`${API_URL}/books/${bookId}/videos`, {
    headers: { Authorization: `Bearer ${getUserToken()}` }
  }),
  getBookProgress: (bookId) => fetchJson(`${API_URL}/books/${bookId}/progress`, {
    headers: { Authorization: `Bearer ${getUserToken()}` }
  }),
  createBook: (data) => fetchJson(`${API_URL}/books`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${getAdminToken()}` },
    body: data // For file upload, use FormData
  }),
  updateBook: (bookId, data) => fetchJson(`${API_URL}/books/${bookId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${getAdminToken()}` },
    body: data // For file upload, use FormData
  }),
  deleteBook: (bookId) => fetchJson(`${API_URL}/books/${bookId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${getAdminToken()}` }
  }),
  addVideoToBook: (bookId, data) => fetchJson(`${API_URL}/books/${bookId}/videos`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${getAdminToken()}` },
    body: data // For file upload, use FormData
  }),
  toggleFeatured: (bookId) => fetchJson(`${API_URL}/books/${bookId}/featured`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${getAdminToken()}` }
  }),
  toggleActivation: (bookId, activated) => fetchJson(`${API_URL}/books/${bookId}/activated`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${getAdminToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ activated })
  }),
  getBookStats: (bookId) => fetchJson(`${API_URL}/books/${bookId}/stats`, {
    headers: { Authorization: `Bearer ${getAdminToken()}` }
  }),
  getNewBooks: (page = 1, limit = 10) => fetchJson(`${API_URL}/books/new-books?page=${page}&limit=${limit}`),
  getBestBooks: (page = 1, limit = 10) => fetchJson(`${API_URL}/books/best-books?page=${page}&limit=${limit}`),
  getBooksUserNoAccess: (subjectId, page = 1, limit = 12) => fetchJson(`${API_URL}/books/subject/${subjectId}/no-access?page=${page}&limit=${limit}`, {
    headers: { Authorization: `Bearer ${getUserToken()}` }
  }),

};

export default BookService;

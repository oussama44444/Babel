import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../params';
const API = API_URL;
const VideoForm = ({ onSuccess }) => {
  const [books, setBooks] = useState([]);
  const [bookPage, setBookPage] = useState(1);
  const [bookLimit] = useState(10);
  const [bookPagination, setBookPagination] = useState(null);
  const [modules, setModules] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    book: '',
    module: '',
    order: 1,
    google_drive_file_id: '',
    duration: '1',
    thumbnail: '',
    is_free: false
  });
  const [loading, setLoading] = useState(false);

  const fetchBooks = async (page = 1) => {
    try {
      const res = await axios.get(`${API}/books?page=${page}&limit=${bookLimit}`);
      setBooks(res.data.data || []);
      setBookPagination(res.data.pagination || null);
      setBookPage(page);
    } catch (err) {
      console.error('Failed to fetch books', err);
      setBooks([]);
      setBookPagination(null);
    }
  };

  useEffect(() => {
    fetchBooks(bookPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (form.book) {
      axios.get(`${API}/modules/book/${form.book}`).then(
        res => {
          //////console.log(res.data);
          setModules(res.data.data);
        }
      );
    } else {
      setModules([]);
    }
  }, [form.book]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2ODk3OTVhOGE4ZDVmMTQ1OWY0MmM2MDUiLCJlbWFpbCI6ImFkbWluQGJhYmVsLWVkdWNhdGlvbi5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NTQ3NjUyNDl9.ZCst0Nerm2bOLPmluhJgsoOcl3Xh0XyM5H0sDcxFEw4';
      await axios.post(`${API}/videos`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLoading(false);
      if (onSuccess) onSuccess();
    } catch (err) {
      setLoading(false);
      alert('Error posting video');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto rounded-lg grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Titre"
          required
          className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          name="order"
          type="number"
          min={1}
          value={form.order}
          onChange={handleChange}
          placeholder="Ordre"
          required
          className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          required
          className="w-full p-3 border border-gray-300 rounded-md text-sm min-h-[60px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          name="google_drive_file_id"
          value={form.google_drive_file_id}
          onChange={handleChange}
          placeholder="Google Drive File ID"
          required
          className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          name="book"
          value={form.book}
          onChange={handleChange}
          required
          className="w-full p-3 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Sélectionner un livre</option>
          {books.map(book => (
            <option key={book._id} value={book._id}>{book.title}</option>
          ))}
        </select>
        {/* Book pagination controls */}
        {bookPagination && (
          <div className="flex items-center gap-2 mt-2 text-sm">
            <button
              type="button"
              onClick={() => fetchBooks(Math.max(1, bookPage - 1))}
              disabled={bookPage <= 1}
              className="px-2 py-1 border rounded disabled:opacity-50"
            >Prev</button>
            <div className="text-gray-600">Page {bookPage} / {bookPagination.pages}</div>
            <button
              type="button"
              onClick={() => fetchBooks(Math.min(bookPagination.pages, bookPage + 1))}
              disabled={bookPage >= bookPagination.pages}
              className="px-2 py-1 border rounded disabled:opacity-50"
            >Next</button>
          </div>
        )}
        <select
          name="module"
          value={form.module}
          onChange={handleChange}
          required
          disabled={modules.length === 0}
          className="w-full p-3 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
        >
          <option value="">{modules.length === 0 ? 'Aucun module disponible' : 'Sélectionner un module'}</option>
          {modules.length > 0 && modules.map(module => (
            <option key={module._id} value={module._id}>{module.title}</option>
          ))}
        </select>
        <input
          name="duration"
          type="number"
          min={1}
          value={form.duration}
          onChange={handleChange}
          placeholder="Durée (secondes)"
          required
          className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          name="thumbnail"
          value={form.thumbnail}
          onChange={handleChange}
          placeholder="URL de la miniature"
          className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div className="flex items-center mb-2">
        <input
          type="checkbox"
          name="is_free"
          checked={!!form.is_free}
          onChange={handleChange}
          className="mr-2"
        />
        <label htmlFor="is_free" className="block text-sm font-medium">Gratuit</label>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="bg-[#00b3c3] hover:bg-[#0099a1]  text-white font-bold py-3 px-8 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Enregistrement...' : 'Ajouter la vidéo'}
      </button>
    </form>
  );
};

export default VideoForm;

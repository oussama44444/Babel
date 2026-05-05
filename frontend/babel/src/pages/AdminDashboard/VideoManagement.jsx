import React, { useEffect, useState } from 'react';
import { useVideo } from '../../contexts/VideoContext';
import VideoForm from '../../components/VideoForm';
import API_URL from '../../params';

const VideoManagement = () => {
  const [books, setBooks] = useState([]);
  const [bookPage, setBookPage] = useState(1);
  const [bookLimit] = useState(10);
  const [bookPagination, setBookPagination] = useState(null);
  const [modules, setModules] = useState([]);
  const { videos, pagination, fetchAllVideos, editVideo, deleteVideo, loading, error } = useVideo();
  const [currentPage, setCurrentPage] = useState(1);
  const limit = pagination?.limit || 10;
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [editForm, setEditForm] = useState({ pdf_files: [], is_free: false });

  // Reusable fetch for admin books (paginated)
  const fetchBooks = async (page = 1) => {
    try {
      const res = await fetch(`${API_URL}/books/admin?page=${page}&limit=${bookLimit}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
      });
      const data = await res.json();
      setBooks(data.data || []);
      setBookPagination(data.pagination || null);
      setBookPage(page);
    } catch (err) {
      console.error('Failed to fetch admin books', err);
      setBooks([]);
      setBookPagination(null);
    }
  };

  useEffect(() => {
    fetchBooks(bookPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    async function fetchModules() {
      if (editForm.book) {
        const res = await fetch(`${API_URL}/modules/book/${editForm.book}`);
        const data = await res.json();
        setModules(data.data || []);
      } else {
        setModules([]);
      }
    }
    fetchModules();
  }, [editForm.book]);

  useEffect(() => {
    fetchAllVideos(currentPage, limit);
  }, [currentPage, limit]);

  // Delete logic
  const handleDeleteClick = (video) => {
    setSelectedVideo(video);
    setShowDeletePopup(true);
  };
  const confirmDelete = async () => {
    if (selectedVideo) {
      await deleteVideo(selectedVideo._id);
    }
    setShowDeletePopup(false);
    setSelectedVideo(null);
  };
  const cancelDelete = () => {
    setShowDeletePopup(false);
    setSelectedVideo(null);
  };

  // Edit logic
  const handleEditClick = async (video) => {
    setSelectedVideo(video);
    const bookId = typeof video.book === 'object' && video.book !== null ? video.book._id : video.book;
    setEditForm({ ...video, book: bookId || '', module: '', is_free: video.is_free ?? false });
    if (bookId) {
      const res = await fetch(`${API_URL}/modules/book/${bookId}`);
      const data = await res.json();
      setModules(data.data || []);
      const foundModule = (data.data || []).find(m => m._id === (typeof video.module === 'object' && video.module !== null ? video.module._id : video.module));
      setEditForm(f => ({ ...f, module: foundModule ? (typeof video.module === 'object' && video.module !== null ? video.module._id : video.module) : '' }));
    } else {
      setModules([]);
      setEditForm(f => ({ ...f, module: '' }));
    }
    if (!books || books.length === 0) {
      try { await fetchBooks(1); } catch (e) { /* ignore */ }
    }
    setShowEditModal(true);
  };
  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm(f => ({
      ...f,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  const submitEdit = async (e) => {
    e.preventDefault();
    if (!editForm.book || !editForm.module) {
      alert('Veuillez sélectionner un livre et un module.');
      return;
    }
    if (selectedVideo) {
      await editVideo(selectedVideo._id, editForm);
    }
    setShowEditModal(false);
    setSelectedVideo(null);
  };
  const cancelEdit = () => {
    setShowEditModal(false);
    setSelectedVideo(null);
  };

  return (
    <div className="min-h-screen font-sans p-4">
      <div className="mt-10 flex flex-col lg:flex-row gap-8 mb-8 items-start">
        {/* Form Section - Left Side */}
        <div className="w-full lg:w-2/5 rounded-lg">
          <VideoForm onSuccess={() => fetchAllVideos(currentPage, limit)} />
        </div>

        {/* Videos Table Section - Right Side */}
        <div className="w-full lg:w-3/5 bg-white rounded-lg border-2 border-gray-200 shadow-md">
          <div className="overflow-x-auto lg:overflow-x-visible">
            <table className="min-w-full divide-y divide-gray-200 table-auto lg:table-fixed">
              <thead className="bg-gray-50 hidden lg:table-header-group">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Titre</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Durée</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 block lg:table-row-group">
                {videos.length === 0 ? (
                  <tr className="block">
                    <td colSpan="4" className="px-6 py-12 text-center text-gray-500 italic block">Aucune vidéo trouvée</td>
                  </tr>
                ) : (
                  videos.map(video => (
                    <tr key={video._id} className="hover:bg-gray-100 transition-colors duration-150 block lg:table-row mb-4 lg:mb-0 border-b lg:border-none">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 block lg:table-cell">
                        <span className="font-semibold lg:hidden">Titre: </span>
                        {video.title}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 block lg:table-cell">
                        <span className="font-semibold lg:hidden">Description: </span>
                        {video.description || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 block lg:table-cell">
                        <span className="font-semibold lg:hidden">Durée: </span>
                        {video.duration ? `${video.duration} s` : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm flex gap-2 justify-end lg:justify-start block lg:table-cell">
                        <span className="font-semibold lg:hidden">Actions: </span>
                        <button className="bg-[#00b3c3] hover:bg-[#0099a1] text-white px-3 py-1 rounded" onClick={() => handleEditClick(video)}>Edit</button>
                        <button className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded" onClick={() => handleDeleteClick(video)}>Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div className="flex flex-wrap gap-2 justify-center py-4 px-2">
              <button
                disabled={currentPage === 1}
                onClick={() => {
                  const newPage = currentPage - 1;
                  setCurrentPage(newPage);
                  fetchAllVideos(newPage, limit);
                }}
                className={`px-3 py-1 rounded-md border text-sm ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-200'}`}
              >&lt;</button>
              {[...Array(pagination.pages).keys()].map(i => (
                <button
                  key={i}
                  onClick={() => {
                    setCurrentPage(i + 1);
                    fetchAllVideos(i + 1, limit);
                  }}
                  className={`px-3 py-1 rounded-md border text-sm ${currentPage === i + 1 ? 'bg-[#0A4DA2] text-white font-bold' : 'bg-white text-[#0A4DA2] hover:bg-gray-200'}`}
                >{i + 1}</button>
              )).slice(0, 10)}
              {pagination.pages > 10 && <span className="px-3 py-1">...</span>}
              <button
                disabled={currentPage === pagination.pages}
                onClick={() => {
                  const newPage = currentPage + 1;
                  setCurrentPage(newPage);
                  fetchAllVideos(newPage, limit);
                }}
                className={`px-3 py-1 rounded-md border text-sm ${currentPage === pagination.pages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-200'}`}
              >&gt;</button>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Popup */}
      {showDeletePopup && (
        <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm bg-white/10 p-4">
          <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-sm">
            <h2 className="text-lg font-semibold mb-4">Confirmer la suppression</h2>
            <p className="mb-6">Voulez-vous vraiment supprimer cette vidéo ?</p>
            <div className="flex justify-end gap-4">
              <button className="bg-gray-300 px-4 py-2 rounded" onClick={cancelDelete}>Annuler</button>
              <button className="bg-red-500 text-white px-4 py-2 rounded" onClick={confirmDelete}>Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm bg-white/10 p-4">
          <form className="bg-white rounded-lg shadow-lg p-8 w-full max-w-lg" onSubmit={submitEdit}>
            <h2 className="text-lg font-semibold mb-4">Modifier la vidéo</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">Titre</label>
                <input name="title" value={editForm.title || ''} onChange={handleEditChange} className="w-full p-2 border rounded" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Durée</label>
                <input name="duration" type="number" value={editForm.duration || ''} onChange={handleEditChange} className="w-full p-2 border rounded" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Ordre</label>
                <input name="order" type="number" min={1} value={editForm.order || 1} onChange={handleEditChange} className="w-full p-2 border rounded" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Google Drive File ID</label>
                <input name="google_drive_file_id" value={editForm.google_drive_file_id || ''} onChange={handleEditChange} className="w-full p-2 border rounded" required />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">Livre</label>
                <select name="book" value={editForm.book || ''} onChange={handleEditChange} className="w-full p-2 border rounded" required>
                  <option value="">Sélectionner un livre</option>
                  {books.map(book => (
                    <option key={book._id} value={book._id}>{book.title}</option>
                  ))}
                </select>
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
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Module</label>
                <select name="module" value={editForm.module || ''} onChange={handleEditChange} className="w-full p-2 border rounded" required disabled={modules.length === 0}>
                  <option value="">{modules.length === 0 ? 'Aucun module disponible' : 'Sélectionner un module'}</option>
                  {modules.map(module => (
                    <option key={module._id} value={module._id}>{module.title}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea name="description" value={editForm.description || ''} onChange={handleEditChange} className="w-full p-2 border rounded" required />
              <div className="flex items-center mt-2">
                <input
                  type="checkbox"
                  name="is_free"
                  checked={!!editForm.is_free}
                  onChange={handleEditChange}
                  className="mr-2"
                />
                <label htmlFor="is_free" className="block text-sm font-medium">Gratuit</label>
              </div>
            </div>
            <div className="flex justify-end gap-4 mt-4">
              <button type="button" className="bg-gray-300 px-4 py-2 rounded" onClick={cancelEdit}>Annuler</button>
              <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">Enregistrer</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default VideoManagement;
import React, { useEffect, useState } from 'react';
import { useBook } from '../../contexts/BookContext';
import { useCategory } from '../../contexts/CategoryContext';

const BookManagement = () => {
  const { books, addBook, loading, error, deleteBook, updateBook, pagination, fetchAllBooks, fetchAllBooksAdmin, toggleActivation } = useBook();
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  // Fetch books when page changes
  useEffect(() => {
    // Use the admin fetch to include deactivated books
    fetchAllBooksAdmin(currentPage);
  }, [currentPage]);
  const { subcategories } = useCategory();
  const [form, setForm] = useState({
    title: '',
    subject: '',
    course: '',
    description: '',
    price: '',
    author: '',
    level: '',
    is_new: false,
    image: null,
    modules: []
  });
  const [moduleFields, setModuleFields] = useState([{ title: '', description: '', order: 1 }]);

  // Modal and popup state
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [editForm, setEditForm] = useState({});

  // Delete logic
  const handleDeleteClick = (book) => {
    setSelectedBook(book);
    setShowDeletePopup(true);
  };
  const confirmDelete = async () => {
    if (selectedBook) {
      await deleteBook(selectedBook._id);
      setShowDeletePopup(false);
      setSelectedBook(null);
    }
  };
  const cancelDelete = () => {
    setShowDeletePopup(false);
    setSelectedBook(null);
  };

  // Edit logic
  const handleEditClick = (book) => {
    let subjectId = book.subject;
    if (subcategories && subcategories.length > 0) {
      if (typeof subjectId === 'object' && subjectId._id) subjectId = subjectId._id;
      if (!subcategories.some(sub => sub._id === subjectId)) {
        const found = subcategories.find(sub => sub.name === subjectId);
        subjectId = found ? found._id : '';
      }
      if (!subjectId && subcategories.length > 0) {
        subjectId = subcategories[0]._id;
      }
    }
    // Deep copy modules to allow editing
    const modules = (book.modules || []).map(m => ({ ...m }));
    setSelectedBook(book);
    setEditForm({
      _id: book._id,
      title: book.title || '',
      price: book.price || '',
      subject: subjectId || '',
      author: book.author || '',
      course: book.course || '',
      is_new: !!book.is_new,
      description: book.description || '',
      level: book.level || '',
      image: null,
      cover_image: book.cover_image || book.image || '',
      modules,
      videos: Array.isArray(book.videos) ? book.videos.map(v => (typeof v === 'object' && v._id ? v._id : v)) : []
    });
    setShowEditModal(true);
  };
  const handleEditChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (name === 'subject') {
      const selected = subcategories?.find(sub => sub._id === value);
      setEditForm(f => ({
        ...f,
        subject: value,
        level: selected ? selected.name : f.level
      }));
    } else if (name === 'image') {
      setEditForm(f => ({ ...f, image: files ? files[0] : value }));
    } else if (type === 'checkbox') {
      setEditForm(f => ({ ...f, [name]: checked }));
    } else {
      setEditForm(f => ({ ...f, [name]: value }));
    }
  };

  // Module editing for edit modal
  const handleEditModuleChange = (idx, e) => {
    const { name, value } = e.target;
    setEditForm(f => ({
      ...f,
      modules: f.modules.map((m, i) => i === idx ? { ...m, [name]: value } : m)
    }));
  };
  const addEditModuleField = () => {
    setEditForm(f => ({
      ...f,
      modules: [...(f.modules || []), { title: '', description: '', order: (f.modules?.length || 0) + 1 }]
    }));
  };
  const removeEditModuleField = (idx) => {
    setEditForm(f => {
      const modules = [...f.modules];
      if (modules.length > 1) {
        modules.splice(idx, 1);
      }
      return { ...f, modules };
    });
  };
  const submitEdit = async (e) => {
    e.preventDefault();
    // Only send fields present in the edit modal
    const data = new FormData();
    // List of fields to send
    const fields = ['title', 'price', 'subject', 'author', 'course', 'is_new', 'description', 'level', 'image', 'videos'];
    fields.forEach(key => {
      if (key === 'image' && editForm.image) {
        data.append('image', editForm.image);
      } else if (key === 'videos' && Array.isArray(editForm.videos)) {
        editForm.videos.forEach(id => {
          data.append('videos[]', typeof id === 'object' && id._id ? id._id : id);
        });
      } else if (key === 'is_new') {
        data.append('is_new', !!editForm.is_new);
      } else if (editForm[key] !== undefined && editForm[key] !== null) {
        data.append(key, editForm[key]);
      }
    });
    // Modules
    if (Array.isArray(editForm.modules)) {
      editForm.modules.forEach((module, idx) => {
        Object.entries(module).forEach(([mKey, mValue]) => {
          data.append(`modules[${idx}][${mKey}]`, mValue);
        });
      });
    }
    await updateBook(editForm._id, data);
    setShowEditModal(false);
    setSelectedBook(null);
  };
  const cancelEdit = () => {
    setShowEditModal(false);
    setSelectedBook(null);
  };

  const handleChange = e => {
    const { name, value, type, checked, files } = e.target;
    if (name === 'subject') {
      const selected = subcategories?.find(sub => sub._id === value);
      setForm(f => ({
        ...f,
        subject: value,
        level: selected ? selected.name : ''
      }));
    } else if (type === 'checkbox') {
      setForm(f => ({ ...f, [name]: checked }));
    } else {
      setForm(f => ({ ...f, [name]: files ? files[0] : value }));
    }
  };

  const handleModuleChange = (idx, e) => {
    const { name, value } = e.target;
    setModuleFields(fields => fields.map((m, i) => i === idx ? { ...m, [name]: value } : m));
  };

  const addModuleField = () => setModuleFields(fields => [...fields, { title: '', description: '', order: fields.length + 1 }]);
  const removeModuleField = idx => setModuleFields(fields => fields.filter((_, i) => i !== idx));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.image) {
      alert("Veuillez sélectionner une image pour le livre.");
      return;
    }
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'modules') return;
      if (key === 'is_new') {
        // Always send as boolean
        data.append('is_new', !!value);
      } else {
        data.append(key, value);
      }
    });
    moduleFields.forEach((module, idx) => {
      Object.entries(module).forEach(([key, value]) => {
        data.append(`modules[${idx}][${key}]`, value);
      });
    });
    try {
      await addBook(data);
      setForm({ title: '', subject: '', course: '', is_new: false, description: '', price: '', author: '', level: '', image: null, modules: [] });
      setModuleFields([{ title: '', description: '', order: 1 }]);
    } catch (err) {}
  };

  return (
  <div className="min-h-screen font-sans">
      <div className="flex flex-col gap-8 mb-8 items-start">
        {/* Form Section - Left Side */}
        <div className="w-full lg:w-2/5 bg-white rounded-lg shadow-lg p-8">
          <form onSubmit={handleSubmit} className="grid gap-6">
            {/* Image Upload Section */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50">
              <div className="mb-4">
               <span className="text-[#00b3c3] font-medium">+ Ajouter une image</span>
                <p className="text-sm text-gray-500 mt-1">
                  {form.image ? form.image.name : 'Aucun fichier choisi'}
                </p>
              </div>
              <button 
                type="button"
                className="bg-[#00b3c3] hover:bg-[#008b98] text-white font-bold py-2 px-4 rounded transition-colors duration-200"
                onClick={() => document.querySelector('input[name="image"]').click()}
              >
                Image du livre
              </button>
              <input 
                name="image" 
                type="file" 
                accept="image/*" 
                onChange={handleChange} 
                required 
                className="hidden" 
              />
            </div>


            {/* Form Fields - Some in the same row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom du livre
                </label>
                <input 
                  name="title" 
                  value={form.title} 
                  onChange={handleChange} 
                  placeholder="Mettre le nom du livre" 
                  required 
                  className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow duration-200" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prix
                </label>
                <input 
                  name="price" 
                  type="number" 
                  value={form.price} 
                  onChange={handleChange} 
                  placeholder="Mettre le prix du livre" 
                  required 
                  className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow duration-200" 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Section
                </label>
                <select 
                  name="subject" 
                  value={form.subject} 
                  onChange={handleChange} 
                  required 
                  className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow duration-200 bg-white"
                >
                  <option value="">Mettre la section du livre</option>
                  {subcategories && subcategories.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Auteur
                </label>
                <input 
                  name="author" 
                  value={form.author} 
                  onChange={handleChange} 
                  placeholder="Auteur" 
                  required 
                  className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow duration-200" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Matiere
                </label>
                <input 
                  name="course" 
                  value={form.course} 
                  onChange={handleChange} 
                  placeholder="Matiere" 
                  required 
                  className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow duration-200" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  nouveau
                </label>
                <input 
                  name="is_new" 
                  type="checkbox" 
                  checked={form.is_new} 
                  onChange={handleChange} 
                  placeholder="Nouveau" 
                  className=" p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow duration-200" 
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea 
                name="description" 
                value={form.description} 
                onChange={handleChange} 
                placeholder="Mettre la description pour livre" 
                required 
                className="w-full p-3 border border-gray-300 rounded-md text-sm min-h-[80px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow duration-200" 
              />
            </div>

            <input 
              name="course" 
              value={form.course} 
              onChange={handleChange} 
              placeholder="Course" 
              required 
              className="hidden" 
            />
            <input 
              name="level" 
              value={form.level} 
              onChange={handleChange} 
              placeholder="Level" 
              required 
              className="hidden" 
            />

            {/* Modules Section */}
            <div>
              <h4 className="mb-2 text-base font-semibold text-gray-800">
                Modules
              </h4>
              {moduleFields.map((module, idx) => (
                <div key={idx} className="mb-4 p-3 border border-gray-200 rounded-lg bg-gray-50 flex flex-col md:flex-row gap-2 md:gap-4 items-center">
                  <input 
                    name="title" 
                    value={module.title} 
                    onChange={e => handleModuleChange(idx, e)} 
                    placeholder="Module Title" 
                    required 
                    className="flex-1 w-full p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" 
                  />
                  <input 
                    name="description" 
                    value={module.description} 
                    onChange={e => handleModuleChange(idx, e)} 
                    placeholder="Module Description" 
                    required 
                    className="flex-1 w-full p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" 
                  />
                  <input 
                    name="order" 
                    type="number" 
                    value={module.order} 
                    onChange={e => handleModuleChange(idx, e)} 
                    placeholder="Order" 
                    required 
                    className="w-full md:w-20 p-2 border border-gray-300 rounded-md text-sm text-center focus:outline-none focus:ring-1 focus:ring-blue-500" 
                  />
                  <button 
                    type="button" 
                    onClick={() => removeModuleField(idx)} 
                    disabled={moduleFields.length === 1} 
                    className="w-full md:w-auto bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button 
                type="button" 
                onClick={addModuleField} 
                className="bg-[#00b3c3] hover:bg-[#008b98] text-white font-medium py-2 px-6 rounded transition-colors duration-200"
              >
                Add Module
              </button>
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="mt-4 w-full bg-[#00b3c3] hover:bg-[#008b98] text-white font-bold py-3 px-8 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Enregistrer...' : 'Enregistrer'}
            </button>
            {error && <div className="text-red-500 text-sm mt-4">{error.message || error.toString()}</div>}
          </form>
        </div>

        {/* Books Table Section - Right Side */}
  <div className="w-full bg-white rounded-lg border-2 border-gray-200">

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Titre
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Auteur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Prix
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Catégorie
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {books.length === 0 ? (
                  <tr>
                    <td 
                      colSpan="5" 
                      className="px-6 py-12 text-center text-gray-500 italic"
                    >
                      Aucun livre trouvé
                    </td>
                  </tr>
                ) : (
                  books.map(book => (
                    <tr key={book._id} className="hover:bg-gray-100 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {book.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {book.author || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {book.price ? `${book.price} TND` : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {book.level || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 max-w-xs truncate">
                        {book.description || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm flex gap-2 items-center">
                        <button
                          className="bg-[#00b3c3] hover:bg-[#0099a1] text-white px-3 py-1 rounded"
                          onClick={() => handleEditClick(book)}
                        >Edit</button>
                        <button
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                          onClick={() => handleDeleteClick(book)}
                        >Delete</button>
                        <button
                          className={`px-3 py-1 rounded text-white ${book.activated ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-500 hover:bg-gray-600'}`}
                          onClick={async () => {
                            try {
                              await toggleActivation(book._id, !book.activated);
                            } catch (err) {
                              console.error('Failed to toggle activation', err);
                            }
                          }}
                        >{book.activated ? 'Active' : 'Inactive'}</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Styled Pagination Controls */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', gap: 4, justifyContent: 'center', paddingTop: 24, paddingBottom: 32 }}>
              <button
                disabled={currentPage === 1}
                onClick={() => {
                  const newPage = currentPage - 1;
                  setCurrentPage(newPage);
                  fetchAllBooksAdmin(newPage);
                }}
                style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #ddd', background: '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
              >&lt;</button>
              {[...Array(pagination.pages).keys()].map(i => (
                <button
                  key={i}
                  onClick={() => {
                    setCurrentPage(i + 1);
                    fetchAllBooksAdmin(i + 1);
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: '1px solid #ddd',
                    background: currentPage === i + 1 ? '#0A4DA2' : '#fff',
                    color: currentPage === i + 1 ? '#fff' : '#0A4DA2',
                    fontWeight: currentPage === i + 1 ? 700 : 500,
                    cursor: 'pointer'
                  }}
                >{i + 1}</button>
              )).slice(0, 10)}
              {pagination.pages > 10 && <span style={{ padding: '4px 10px' }}>...</span>}
              <button
                disabled={currentPage === pagination.pages}
                onClick={() => {
                  const newPage = currentPage + 1;
                  setCurrentPage(newPage);
                  fetchAllBooksAdmin(newPage);
                }}
                style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #ddd', background: '#fff', cursor: currentPage === pagination.pages ? 'not-allowed' : 'pointer' }}
              >&gt;</button>
            </div>
          )}
        </div>
      </div>
    {/* Delete Confirmation Popup */}
    {showDeletePopup && (
      <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm bg-white/10">
        <div className="bg-white rounded-lg shadow-lg p-8 min-w-[300px]">
          <h2 className="text-lg font-semibold mb-4">Confirmer la suppression</h2>
          <p className="mb-6">Voulez-vous vraiment supprimer ce livre ?</p>
          <div className="flex justify-end gap-4">
            <button className="bg-gray-300 px-4 py-2 rounded" onClick={cancelDelete}>Annuler</button>
            <button className="bg-red-500 text-white px-4 py-2 rounded" onClick={confirmDelete}>Supprimer</button>
          </div>
        </div>
      </div>
    )}

    {/* Edit Modal */}
    {showEditModal && (
      <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm bg-white/10">
        <div className="bg-white rounded-lg shadow-lg p-6 min-w-[350px] text-xs max-h-[90vh] overflow-y-auto">
          <form onSubmit={submitEdit}>
          
                      {!editForm.image && editForm.cover_image && (
              <div className="flex-1 flex flex-row items-center ml-2 gap-2">
                <span className="text-[10px] text-gray-500">Nom du image actuel :</span>
                <span className="text-[10px] text-gray-700">
                  {typeof editForm.cover_image === 'string' ? editForm.cover_image.split('/').pop() : 'Image actuelle'}
                </span>
              </div>
            )}
          {/* Image upload */}
          <div className="mb-2 flex flex-row space-between">
            <div className="flex-1 flex flex-col justify-between">
              <label className="block text-xs font-medium mb-1">Image du livre</label>
              <input
                name="image"
                type="file"
                accept="image/*"
                onChange={handleEditChange}
                className="w-full p-1 border rounded text-xs"
              />
              {editForm.image && typeof editForm.image === 'object' && editForm.image.name && (
                <p className="text-[10px] text-gray-500 mt-1">Fichier sélectionné : {editForm.image.name}</p>
              )}
            </div>
            {/* Show current cover image if available and no new file selected */}

          </div>
          {/* First row: Titre & Prix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
            <div>
              <label className="block text-xs font-medium mb-1">Titre</label>
              <input name="title" value={editForm.title || ''} onChange={handleEditChange} className="w-full p-1 border rounded text-xs" required />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Prix</label>
              <input name="price" type="number" value={editForm.price || ''} onChange={handleEditChange} className="w-full p-1 border rounded text-xs" required />
            </div>
          </div>
          {/* Second row: Catégorie & Auteur */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
            <div>
              <label className="block text-xs font-medium mb-1">Section</label>
              <select name="subject" value={editForm.subject || ''} onChange={handleEditChange} className="w-full p-1 border rounded bg-white text-xs" required>
                <option value="">Mettre la section du livre</option>
                {subcategories && subcategories.map(sub => (
                  <option key={sub._id} value={sub._id}>{sub.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Auteur</label>
              <input name="author" value={editForm.author || ''} onChange={handleEditChange} className="w-full p-1 border rounded text-xs" required />
            </div>
          </div>
          {/* Third row: Matiere & Description */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-2">
            <div>
              <label className="block text-xs font-medium mb-1">Matiere</label>
              <input name="course" value={editForm.course || ''} onChange={handleEditChange} className="w-full p-1 border rounded text-xs" required />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Description</label>
              <textarea name="description" value={editForm.description || ''} onChange={handleEditChange} className="w-full p-1 border rounded text-xs" required />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Nouveau</label>
              <input name="is_new" type="checkbox" checked={editForm.is_new || false} onChange={handleEditChange} className="p-1 border rounded text-xs" />
            </div>

          </div>
          {/* Modules editing */}
          <div className="mb-2">
            <h4 className="mb-1 text-xs font-semibold text-gray-800">Modules</h4>
            {editForm.modules && editForm.modules.map((module, idx) => (
              <div key={module._id || idx} className="mb-1 p-1 border border-gray-200 rounded-lg bg-gray-50 flex flex-col md:flex-row gap-1 md:gap-2 items-center text-xs">
                <input
                  name="title"
                  value={module.title || ''}
                  onChange={e => handleEditModuleChange(idx, e)}
                  placeholder="Module Title"
                  required
                  className="flex-1 w-full p-1 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <input
                  name="description"
                  value={module.description || ''}
                  onChange={e => handleEditModuleChange(idx, e)}
                  placeholder="Module Description"
                  required
                  className="flex-1 w-full p-1 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <input
                  name="order"
                  type="number"
                  value={module.order || ''}
                  onChange={e => handleEditModuleChange(idx, e)}
                  placeholder="Order"
                  required
                  className="w-full md:w-16 p-1 border border-gray-300 rounded-md text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => removeEditModuleField(idx)}
                  disabled={editForm.modules.length === 1}
                  className="w-full md:w-auto bg-red-500 hover:bg-red-600 text-white font-medium py-1 px-2 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-xs"
                >Remove</button>
              </div>
            ))}
            <button
              type="button"
              onClick={addEditModuleField}
              className="bg-[#00b3c3] hover:bg-[#008b98] text-white font-medium py-1 px-3 rounded transition-colors duration-200 text-xs"
            >Add Module</button>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="bg-gray-300 px-2 py-1 rounded text-xs" onClick={cancelEdit}>Annuler</button>
            <button type="submit" className="bg-blue-500 text-white px-2 py-1 rounded text-xs">Enregistrer</button>
          </div>
          </form>
        </div>
      </div>
    )}
    </div>
  );
};
export default BookManagement;
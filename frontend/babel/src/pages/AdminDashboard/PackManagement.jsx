import React, { useEffect, useState } from 'react';
import { useBook } from '../../contexts/BookContext';
import { usePack } from '../../contexts/PackContext';

const PackManagement = () => {
  const { books, fetchAllBooks } = useBook();
  const { 
    packs, 
    loading, 
    error, 
    pagination,
    fetchAllPacks,
    createPack: createPackAPI,
    updatePack: updatePackAPI,
    deletePack: deletePackAPI,
    setError
  } = usePack();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [selectedPack, setSelectedPack] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [createAttempted, setCreateAttempted] = useState(false);
  const [editAttempted, setEditAttempted] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form states
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    books: [],
    image: null,
    featured: false
  });

  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    books: [],
    image: null,
    featured: false
  });

  // Fetch packs - now using PackContext
  const fetchPacks = async (page = 1) => {
    setCurrentPage(page);
    await fetchAllPacks(page);
  };

  // Create pack - now using PackContext with FormData
  const createPack = async (e) => {
    e.preventDefault();
  setCreateAttempted(true);
    
    // Require image and at least one book
    if (!form.image) {
      setError("Veuillez sélectionner une image pour le pack.");
      return;
    }

    if (!Array.isArray(form.books) || form.books.length === 0) {
      setError("Veuillez sélectionner au moins un livre pour le pack.");
      return;
    }

    // All validations passed — mark creating to prevent double clicks and show spinner
    setCreating(true);
    try {
      const formData = new FormData();
      
      // Add all form fields to FormData
      Object.entries(form).forEach(([key, value]) => {
        if (key === 'books') {
          // Send books as JSON string
          formData.append('books', JSON.stringify(value));
        } else if (key === 'featured') {
          // Send featured as boolean
          formData.append('featured', !!value);
        } else if (value !== null && value !== undefined && value !== '') {
          formData.append(key, value);
        }
      });

      await createPackAPI(formData);
      setShowCreateModal(false);
      resetForm();
      fetchPacks(currentPage);
    } catch (err) {
      setError(err.message || 'Failed to create pack');
    } finally {
      setCreating(false);
    }
  };

  // Update pack - now using PackContext with FormData
  const updatePack = async (e) => {
    e.preventDefault();
  setEditAttempted(true);
    
    try {
      // Require at least one book
      if (!Array.isArray(editForm.books) || editForm.books.length === 0) {
        setError("Veuillez sélectionner au moins un livre pour le pack.");
        return;
      }

      // Require an image either existing on pack or newly selected
      const hasExistingImage = !!selectedPack?.cover_image;
      const hasNewImage = !!editForm.image;
      if (!hasExistingImage && !hasNewImage) {
        setError("Veuillez fournir une image pour le pack (téléchargez-en une nouvelle).");
        return;
      }
      const formData = new FormData();
      
      // Add all editForm fields to FormData
      Object.entries(editForm).forEach(([key, value]) => {
        if (key === 'books') {
          // Send books as JSON string
          formData.append('books', JSON.stringify(value));
        } else if (key === 'featured') {
          // Send featured as boolean
          formData.append('featured', !!value);
        } else if (value !== null && value !== undefined && value !== '') {
          formData.append(key, value);
        }
      });

      await updatePackAPI(selectedPack._id, formData);
      setShowEditModal(false);
      setSelectedPack(null);
      resetEditForm();
      fetchPacks(currentPage);
    } catch (err) {
      setError(err.message || 'Failed to update pack');
    }
  };

  // Delete pack - now using PackContext
  const deletePack = async () => {
    try {
      await deletePackAPI(selectedPack._id);
      setShowDeletePopup(false);
      setSelectedPack(null);
      fetchPacks(currentPage);
    } catch (err) {
      setError(err.message || 'Failed to delete pack');
    }
  };

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      price: '',
      discountPrice: '',
      books: [],
      image: null,
      featured: false
    });
  };

  const resetEditForm = () => {
    setEditForm({
      name: '',
      description: '',
      price: '',
      discountPrice: '',
      books: [],
      image: null,
      featured: false
    });
  };

  const handleEditPack = (pack) => {
    setSelectedPack(pack);
    setEditForm({
      name: pack.name || '',
      description: pack.description || '',
      price: pack.price || '',
      discountPrice: pack.discountPrice || '',
      books: pack.books?.map(book => book._id) || [],
      image: null,
      featured: pack.featured || false
    });
    setShowEditModal(true);
  };

  const handleDeletePack = (pack) => {
    setSelectedPack(pack);
    setShowDeletePopup(true);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    fetchPacks(newPage);
  };

  useEffect(() => {
    fetchPacks();
    fetchAllBooks(); // Fetch books for selection
  }, []);

  // Validation flags
  const createValid = Array.isArray(form.books) && form.books.length > 0 && !!form.image;
  const editValid = Array.isArray(editForm.books) && editForm.books.length > 0 && (!!selectedPack?.cover_image || !!editForm.image);

  return (
    <div style={{  marginTop:20}}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32,}}>
        <h2 style={{ fontSize: 28, fontWeight: 700, color: '#0A4DA2' }}>Gestion des Packs</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          style={{
            padding: '12px 24px',
            background: '#0A4DA2',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            fontSize: 16,
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Créer un Pack
        </button>
      </div>

      {/* Error display */}
      {error && (
        <div style={{ 
          background: '#FEF2F2', 
          color: '#DC2626', 
          padding: 16, 
          borderRadius: 8, 
          marginBottom: 16,
          border: '1px solid #FECACA'
        }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && <div>Chargement...</div>}

      {/* Packs Table */}
      {packs && packs.length > 0 ? (
        <div className="bg-white rounded-2xl shadow p-0 overflow-hidden border border-gray-200">
          <table className="w-full text-[15px] border-collapse">
            <thead>
              <tr className="text-gray-400 text-left font-medium text-[13px] bg-gray-50">
                <th className="py-4 px-6 rounded-tl-2xl">NOM</th>
                <th className="py-4 px-2">DESCRIPTION</th>
                <th className="py-4 px-2">LIVRES</th>
                <th className="py-4 px-2">PRIX</th>
                <th className="py-4 px-2">ÉCONOMIES</th>
                <th className="py-4 px-2">STATUT</th>
                <th className="py-4 px-6 rounded-tr-2xl">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {packs.map(pack => (
                <tr key={pack._id} className="border-b border-gray-100 font-normal text-[15px] text-gray-700">
                  <td className="py-3 px-5 font-normal">
                    <div className="flex items-center gap-3">
                      {pack.cover_image && (
                        <img 
                          src={pack.cover_image} 
                          alt={pack.name}
                          className="w-10 h-10 rounded object-cover"
                        />
                      )}
                      <div>
                        <div className="font-medium">{pack.name}</div>
                        {pack.featured && (
                          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                            Vedette
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 font-normal">
                    {pack.description?.substring(0, 50)}...
                  </td>
                  <td className="py-3 px-2 font-normal">
                    {pack.total_books || pack.books?.length || 0} livres
                  </td>
                  <td className="py-3 px-2 font-normal">
                    <div>
                      {pack.discountPrice ? (
                        <>
                          <span className="text-red-500 font-medium">{pack.discountPrice} TND</span>
                          <br />
                          <span className="text-gray-400 line-through text-sm">{pack.price} TND</span>
                        </>
                      ) : (
                        <span className="font-medium">{pack.price} TND</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-2 font-normal">
                    {pack.savings > 0 ? (
                      <span className="text-green-600 font-medium">
                        {pack.savings.toFixed(2)} TND
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-2 font-normal">
                    <span className={`px-2 py-1 rounded text-xs ${
                      pack.availability 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {pack.availability ? 'Disponible' : 'Indisponible'}
                    </span>
                  </td>
                  <td className="py-3 px-6 font-normal">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditPack(pack)}
                        className="text-blue-600 hover:text-blue-800 px-2 py-1 rounded text-sm"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDeletePack(pack)}
                        className="text-red-600 hover:text-red-800 px-2 py-1 rounded text-sm"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !loading && <div>Aucun pack trouvé.</div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div style={{ marginTop: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>
            Affichage des résultats {((currentPage - 1) * 10 + 1)} à {Math.min(currentPage * 10, pagination.total)} sur {pagination.total}
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button 
              disabled={currentPage === 1} 
              onClick={() => handlePageChange(currentPage - 1)}
              style={{ 
                padding: '4px 10px', 
                borderRadius: 6, 
                border: '1px solid #ddd', 
                background: '#fff', 
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer' 
              }}
            >
              &lt;
            </button>
            {[...Array(pagination.totalPages).keys()].map(i => (
              <button 
                key={i} 
                onClick={() => handlePageChange(i + 1)}
                style={{ 
                  padding: '4px 10px', 
                  borderRadius: 6, 
                  border: '1px solid #ddd', 
                  background: currentPage === i + 1 ? '#0A4DA2' : '#fff', 
                  color: currentPage === i + 1 ? '#fff' : '#0A4DA2', 
                  fontWeight: currentPage === i + 1 ? 700 : 500, 
                  cursor: 'pointer' 
                }}
              >
                {i + 1}
              </button>
            )).slice(0, 10)}
            <button 
              disabled={currentPage === pagination.totalPages} 
              onClick={() => handlePageChange(currentPage + 1)}
              style={{ 
                padding: '4px 10px', 
                borderRadius: 6, 
                border: '1px solid #ddd', 
                background: '#fff', 
                cursor: currentPage === pagination.totalPages ? 'not-allowed' : 'pointer' 
              }}
            >
              &gt;
            </button>
          </div>
        </div>
      )}

      {/* Create Pack Modal */}
      {showCreateModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#fff',
            padding: 32,
            borderRadius: 16,
            width: '90%',
            maxWidth: 600,
            maxHeight: '90vh',
            overflow: 'auto',
            position: 'relative'
          }}>
            {(creating || loading) && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(255,255,255,0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2000
              }}>
                <div style={{ textAlign: 'center' }}>
                  <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" width={48} height={48}>
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                  </svg>
                  <div style={{ marginTop: 8, fontWeight: 700, color: '#0A4DA2' }}>Création en cours...</div>
                </div>
              </div>
            )}
            <h3 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24, color: '#0A4DA2' }}>
              Créer un Nouveau Pack
            </h3>
            
            <form onSubmit={createPack}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                  Nom du Pack *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({...form, name: e.target.value})}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: 8,
                    fontSize: 16
                  }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                  Description *
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({...form, description: e.target.value})}
                  required
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: 8,
                    fontSize: 16,
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                    Prix (TND) *
                  </label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({...form, price: e.target.value})}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      fontSize: 16
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                    Prix Remisé (TND)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.discountPrice}
                    onChange={(e) => setForm({...form, discountPrice: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      fontSize: 16
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                  Sélectionner les Livres *
                </label>
                <div style={{ 
                  maxHeight: 200, 
                  overflow: 'auto', 
                  border: '1px solid #ddd', 
                  borderRadius: 8, 
                  padding: 8 
                }}>
                  {books?.map(book => (
                    <label key={book._id} style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      padding: 8, 
                      cursor: 'pointer' 
                    }}>
                      <input
                        type="checkbox"
                        checked={form.books.includes(book._id)}       
                        onChange={(e) => {
                          if (e.target.checked) {
                            setForm({...form, books: [...form.books, book._id]});
                          } else {
                            setForm({...form, books: form.books.filter(id => id !== book._id)});
                          }
                        }}
                        style={{ marginRight: 8 }}
                      />
                      <span>{book.title} - {book.price} TND</span>
                    </label>
                  ))}
                </div>
                {createAttempted && (!Array.isArray(form.books) || form.books.length === 0) && (
                  <div style={{ color: '#DC2626', marginTop: 8 }}>Veuillez sélectionner au moins un livre.</div>
                )}
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                    Image du Pack *
                </label>
                <input
                  type="file"
                  accept="image/*"
                    onChange={(e) => setForm({...form, image: e.target.files[0]})}
                    required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: 8,
                    fontSize: 16
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 16, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => {
                      setShowCreateModal(false);
                      resetForm();
                      setCreating(false);
                  }}
                  style={{
                    padding: '12px 24px',
                    border: '1px solid #ddd',
                    background: '#fff',
                    borderRadius: 8,
                    fontSize: 16,
                    cursor: 'pointer'
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading || creating}
                  style={{
                    padding: '12px 24px',
                    background: '#0A4DA2',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 8,
                    fontSize: 16,
                    fontWeight: 600,
                    cursor: (loading || creating) ? 'not-allowed' : 'pointer'
                  }}
                >
                  {creating || loading ? 'Création...' : 'Créer le Pack'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Pack Modal */}
      {showEditModal && selectedPack && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#fff',
            padding: 32,
            borderRadius: 16,
            width: '90%',
            maxWidth: 600,
            maxHeight: '90vh',
            overflow: 'auto',
            position: 'relative'
          }}>
            {loading && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(255,255,255,0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2000
              }}>
                <div style={{ textAlign: 'center' }}>
                  <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" width={48} height={48}>
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                  </svg>
                  <div style={{ marginTop: 8, fontWeight: 700, color: '#0A4DA2' }}>Modification en cours...</div>
                </div>
              </div>
            )}
            <h3 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24, color: '#0A4DA2' }}>
              Modifier le Pack
            </h3>
            
            <form onSubmit={updatePack}>
              {/* Same form structure as create modal but with editForm */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                  Nom du Pack *
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: 8,
                    fontSize: 16
                  }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                  Description *
                </label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                  required
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: 8,
                    fontSize: 16,
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                    Prix (TND) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editForm.price}
                    onChange={(e) => setEditForm({...editForm, price: e.target.value})}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      fontSize: 16
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                    Prix Remisé (TND)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editForm.discountPrice}
                    onChange={(e) => setEditForm({...editForm, discountPrice: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      fontSize: 16
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                  Sélectionner les Livres *
                </label>
                <div style={{ 
                  maxHeight: 200, 
                  overflow: 'auto', 
                  border: '1px solid #ddd', 
                  borderRadius: 8, 
                  padding: 8 
                }}>
                  {books?.map(book => (
                    <label key={book._id} style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      padding: 8, 
                      cursor: 'pointer' 
                    }}>
                      <input
                        type="checkbox"
                        checked={editForm.books.includes(book._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditForm({...editForm, books: [...editForm.books, book._id]});
                          } else {
                            setEditForm({...editForm, books: editForm.books.filter(id => id !== book._id)});
                          }
                        }}
                        style={{ marginRight: 8 }}
                      />
                      <span>{book.title} - {book.price} TND</span>
                    </label>
                  ))}
                </div>
                {editAttempted && (!Array.isArray(editForm.books) || editForm.books.length === 0) && (
                  <div style={{ color: '#DC2626', marginTop: 8 }}>Veuillez sélectionner au moins un livre.</div>
                )}
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                    Nouvelle Image du Pack {selectedPack && !selectedPack.cover_image ? '*' : ''}
                </label>
                <input
                  type="file"
                  accept="image/*"
                    onChange={(e) => setEditForm({...editForm, image: e.target.files[0]})}
                    // if pack has no existing image, make file input required
                    required={!selectedPack?.cover_image}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #ddd',
                    borderRadius: 8,
                    fontSize: 16
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: 16, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedPack(null);
                    resetEditForm();
                      setEditAttempted(false);
                  }}
                  style={{
                    padding: '12px 24px',
                    border: '1px solid #ddd',
                    background: '#fff',
                    borderRadius: 8,
                    fontSize: 16,
                    cursor: 'pointer'
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: '12px 24px',
                    background: '#0A4DA2',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 8,
                    fontSize: 16,
                    fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {loading ? 'Modification...' : 'Modifier le Pack'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeletePopup && selectedPack && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#fff',
            padding: 32,
            borderRadius: 16,
            width: '90%',
            maxWidth: 400
          }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16, color: '#DC2626' }}>
              Confirmer la Suppression
            </h3>
            <p style={{ marginBottom: 24, color: '#666' }}>
              Êtes-vous sûr de vouloir supprimer le pack "{selectedPack.name}" ? Cette action est irréversible.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowDeletePopup(false);
                  setSelectedPack(null);
                }}
                style={{
                  padding: '12px 24px',
                  border: '1px solid #ddd',
                  background: '#fff',
                  borderRadius: 8,
                  fontSize: 16,
                  cursor: 'pointer'
                }}
              >
                Annuler
              </button>
              <button
                onClick={deletePack}
                disabled={loading}
                style={{
                  padding: '12px 24px',
                  background: '#DC2626',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 16,
                  fontWeight: 600,
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackManagement;

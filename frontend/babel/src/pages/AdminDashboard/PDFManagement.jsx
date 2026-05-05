import React, { useEffect, useState } from 'react';
import { useVideo } from '../../contexts/VideoContext';

const PdfManagement = () => {
  const { videos, pagination, fetchAllVideos, editVideo, loading, error } = useVideo();
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [editForm, setEditForm] = useState({ pdf_files: [] });

  useEffect(() => {
    fetchAllVideos(currentPage, limit);
  }, [currentPage, limit]);

  // Edit PDF logic
  const handleEditClick = (video) => {
    setSelectedVideo(video);
    setEditForm({
      pdf_files: Array.isArray(video.pdf_files) ? video.pdf_files : [],
    });
    setShowEditModal(true);
  };

  const handlePdfChange = (index, value) => {
    setEditForm(f => {
      const pdfs = [...f.pdf_files];
      pdfs[index] = value;
      return { ...f, pdf_files: pdfs };
    });
  };

  const addPdfField = () => {
    setEditForm(f => ({
      ...f,
      pdf_files: [...(f.pdf_files || []), ''],
    }));
  };

  const removePdfField = (index) => {
    setEditForm(f => {
      const pdfs = [...f.pdf_files];
      pdfs.splice(index, 1);
      return { ...f, pdf_files: pdfs };
    });
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    // Only allow non-empty PDF IDs
    const filteredPdfs = (editForm.pdf_files || []).filter(id => id.trim() !== '');
    if (selectedVideo) {
      await editVideo(selectedVideo._id, { pdf_files: filteredPdfs });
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
      <div className="flex flex-col gap-8 mb-8 items-start">
        {/* Videos Table Section */}
        <div className="w-full bg-white rounded-lg border-2 border-gray-200 shadow-md">
          <div className="overflow-x-auto lg:overflow-x-visible">
            <table className="min-w-full divide-y divide-gray-200 table-auto lg:table-fixed">
              <thead className="bg-gray-50 hidden lg:table-header-group">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Titre Vidéo</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">PDFs associés</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 block lg:table-row-group">
                {videos.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-12 text-center text-gray-500 italic">Aucune vidéo trouvée</td>
                  </tr>
                ) : (
                  videos.map(video => (
                    <tr key={video._id} className="hover:bg-gray-100 transition-colors duration-150 block lg:table-row mb-4 lg:mb-0 border-b lg:border-none">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 block lg:table-cell">
                        <span className="font-semibold lg:hidden">Titre Vidéo: </span>
                        {video.title}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 block lg:table-cell">
                        <span className="font-semibold lg:hidden">PDFs associés: </span>
                        {(video.pdf_files && video.pdf_files.length > 0)
                          ? <div className="flex flex-wrap gap-1 mt-1 lg:mt-0">{video.pdf_files.map((pdf, idx) => <span key={idx} className="bg-gray-200 text-gray-800 text-xs font-semibold px-2 py-1 rounded-full">{pdf}</span>)}</div>
                          : <span className="italic text-gray-400">Aucun PDF</span>}
                      </td>
                      <td className="px-4 py-3 text-sm flex gap-2 justify-start lg:justify-start block lg:table-cell">
                        <span className="font-semibold lg:hidden">Actions: </span>
                        <button className="bg-[#00b3c3] hover:bg-[#0099a1] text-white px-3 py-1 rounded mt-1 lg:mt-0" onClick={() => handleEditClick(video)}>Edit PDFs</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Pagination Controls */}
          {pagination && pagination.pages > 1 && (
            <div className="flex flex-wrap gap-2 justify-center py-4 px-2">
              <button
                disabled={currentPage === 1}
                onClick={() => {
                  setCurrentPage(currentPage - 1);
                }}
                className={`px-3 py-1 rounded-md border text-sm ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-200'}`}
              >&lt;</button>
              {[...Array(pagination.pages).keys()].map(i => (
                <button
                  key={i}
                  onClick={() => {
                    setCurrentPage(i + 1);
                  }}
                  className={`px-3 py-1 rounded-md border text-sm ${currentPage === i + 1 ? 'bg-[#0A4DA2] text-white font-bold' : 'bg-white text-[#0A4DA2] hover:bg-gray-200'}`}
                >{i + 1}</button>
              )).slice(0, 10)}
              {pagination.pages > 10 && <span className="px-3 py-1">...</span>}
              <button
                disabled={currentPage === pagination.pages}
                onClick={() => {
                  setCurrentPage(currentPage + 1);
                }}
                className={`px-3 py-1 rounded-md border text-sm ${currentPage === pagination.pages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-200'}`}
              >&gt;</button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm" onClick={cancelEdit}></div>
          <form className="bg-white rounded-lg shadow-2xl p-6 md:p-8 w-full max-w-lg relative" onSubmit={submitEdit}>
            <h2 className="text-xl font-bold mb-4">Modifier les PDFs de la vidéo</h2>
            <div className="mb-4 max-h-64 overflow-y-auto pr-2">
              <label className="block text-sm font-medium mb-2">PDFs associés (ID)</label>
              {(editForm.pdf_files || []).map((pdfId, idx) => (
                <div key={idx} className="flex gap-2 mb-2 items-center">
                  <input
                    type="text"
                    value={pdfId}
                    onChange={e => handlePdfChange(idx, e.target.value)}
                    className="flex-grow p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="ID du PDF"
                  />
                  <button
                    type="button"
                    className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors"
                    onClick={() => removePdfField(idx)}
                    aria-label="Supprimer"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-md transition-colors"
              onClick={addPdfField}
            >
              Ajouter un PDF
            </button>
            <div className="flex justify-end gap-4 mt-6">
              <button
                type="button"
                className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-md transition-colors"
                onClick={cancelEdit}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md transition-colors"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default PdfManagement;
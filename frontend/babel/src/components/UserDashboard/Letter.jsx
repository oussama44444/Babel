import React, { useEffect, useState } from 'react';
import { useVideo } from '../../contexts/VideoContext';
import API_URL from '../../params';

export default function Letter() {
  const { freePdfs, freePdfsPagination, fetchFreePdfs, loading } = useVideo();
  const [page, setPage] = useState(1);
  const limit = 10;
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [activePdf, setActivePdf] = useState(null);

  useEffect(() => {
    fetchFreePdfs(page, limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const totalPages = freePdfsPagination && freePdfsPagination.pages ? freePdfsPagination.pages : Math.ceil((freePdfsPagination.total || 0) / limit);

  return (
    <div className="p-4 md:p-8 min-h-screen">
      <h2 className="text-right text-2xl sm:text-3xl mr-2 pb-4 md:pb-8 font-black">دروس / امتحانات / تمارين</h2>

      {/* Main container for the PDF items */}
      <div className="w-full overflow-x-auto pb-4">
        <div className="flex flex-row gap-4 pb-2 min-w-max">
          {loading && <div className="flex-shrink-0 w-full text-center">Loading...</div>}
          {!loading && (!freePdfs || freePdfs.length === 0) && (
            <div className="flex-shrink-0 w-full text-center">No PDFs found.</div>
          )}

          {freePdfs && freePdfs.map(item => (
            item.pdfs.map(pdf => (
              <div key={pdf.id} className="w-40 sm:w-48 md:w-56 flex-shrink-0 rounded-2xl overflow-hidden bg-white shadow-md p-3 flex flex-col items-center">
                <div className="w-full h-36 bg-gray-100 flex items-center justify-center mb-3">
                  <img src={pdf.thumbnailLink } alt={pdf.name} className="max-h-full object-contain" />
                </div>
                <div className="text-sm text-center font-semibold mb-2">{pdf.name}</div>
                <button onClick={() => { setActivePdf(pdf); setPdfModalOpen(true); }} className="text-xs text-blue-600">View</button>
              </div>
            ))
          ))}
        </div>
      </div>

      {/* PDF modal */}
      {pdfModalOpen && activePdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="w-[90%] max-w-4xl bg-white rounded-lg overflow-hidden">
            <div className="flex justify-between items-center p-3 border-b">
              <div className="font-semibold">{activePdf.name}</div>
              <button onClick={() => { setPdfModalOpen(false); setActivePdf(null); }} className="px-3 py-1">✕</button>
            </div>
            <div className="h-[80vh] relative">
              <iframe
                title={activePdf.name}
                src={`https://drive.google.com/file/d/${activePdf.id}/preview#toolbar=0`}
                className="w-full h-full"
                sandbox="allow-scripts allow-same-origin"
                style={{ pointerEvents: 'auto' }}
              />
              {/* Overlay to hide the popout button in top-right corner */}
              <div className="absolute top-0 right-0 w-12 h-12 bg-white pointer-events-none"></div>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-2 bg-gray-200 rounded" disabled={page === 1}>Prev</button>
          <div className="px-3 py-2 bg-white rounded">{page} / {totalPages}</div>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-3 py-2 bg-gray-200 rounded" disabled={page === totalPages}>Next</button>
        </div>
      )}
    </div>
  );
}
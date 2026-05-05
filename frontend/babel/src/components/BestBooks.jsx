import React, { useEffect, useState } from 'react';
import { useBook } from '../contexts/BookContext';
import BookCard from './BookCard';
import AddToCartModal from './AddToCartModal';

const BestBooks = () => {
  const { fetchBestBooks, bestPagination, loading } = useBook();
  const [bestBooks, setBestBooks] = useState([]);
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const openModal = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setSelectedProduct(null);
  };

  useEffect(() => {
    const loadBooks = async () => {
      const res = await fetchBestBooks(page, 12);
      setBestBooks(res.data || []);
    };
    loadBooks();
  }, [page, ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h2 className="text-4xl font-bold text-center mb-8 text-blue-700">أفضل الكتب المدرسية</h2>
      {loading ? <div className="text-center">جاري التحميل...</div> : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {bestBooks.map(book => (
            <BookCard key={book._id} product={book} onOpenModal={openModal} />
          ))}
        </div>
      )}
      <AddToCartModal isOpen={modalOpen} onClose={closeModal} selectedProduct={selectedProduct} />
      {bestPagination.pages > 1 && (
        <div className="flex justify-center mt-8 gap-2">
          {[...Array(bestPagination.pages)].map((_, i) => (
            <button
              key={i + 1}
              onClick={() => setPage(i + 1)}
              className={`px-4 py-2 border rounded ${page === i + 1 ? 'bg-yellow-600 text-white' : 'bg-white text-yellow-600'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default BestBooks;

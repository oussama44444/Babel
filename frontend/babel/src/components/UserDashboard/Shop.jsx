import React from "react";
import { useBook } from '../../contexts/BookContext';
import { usePack } from '../../contexts/PackContext';
import BookCard from '../BookCard';
import PackCard from '../PackCard';
import AddToCartModal from '../AddToCartModal';
import { useState } from 'react'; // Import useState


export default function Shop() {
    const { books, pagination: bookPagination, fetchAllBooks, loading: bookLoading } = useBook();
    const { packs, pagination: packPagination, fetchPacksForUser, loading: packLoading } = usePack();
    
    const [selectedFilters, setSelectedFilters] = React.useState({});
    const [page, setPage] = React.useState(1);
    const [activeTab, setActiveTab] = React.useState('books'); // 'books' or 'packs'
    const [modalOpen, setModalOpen] = React.useState(false);
    const [selectedProduct, setSelectedProduct] = React.useState(null);
    const [isFilterOpen, setIsFilterOpen] = useState(false); // New state for mobile filter visibility
    
    const openModal = (product) => {
      setSelectedProduct(product);
      setModalOpen(true);
    };
    
    const closeModal = () => {
      setModalOpen(false);
      setSelectedProduct(null);
    };
  
    // Extract grades and years from books
    const grades = React.useMemo(() => {
      const gradeMap = {};
      books.forEach(book => {
        if (!gradeMap[book.level]) gradeMap[book.level] = [];
        if (!gradeMap[book.level].includes(book.year)) gradeMap[book.level].push(book.year);
      });
      return gradeMap;
    }, [books]);
  
    React.useEffect(() => {
      const serverLimit = packPagination?.limit || 10;
      if (activeTab === 'books') {
        fetchAllBooks(page);
      } else {
        fetchPacksForUser(page, serverLimit);
      }
    }, [page, activeTab]);
  
    const handleCheckboxChange = (level, year) => {
      setSelectedFilters(prev => {
        const newFilters = { ...prev };
        if (!newFilters[level]) newFilters[level] = [];
        if (newFilters[level].includes(year)) {
          newFilters[level] = newFilters[level].filter(y => y !== year);
          if (newFilters[level].length === 0) delete newFilters[level];
        } else {
          newFilters[level] = [...newFilters[level], year];
        }
        return newFilters;
      });
    };
  
    const filteredBooks = React.useMemo(() => {
      if (Object.keys(selectedFilters).length === 0) return books;
      return books.filter(book => {
        return Object.keys(selectedFilters).some(level =>
          book.level === level && selectedFilters[level].includes(book.year)
        );
      });
    }, [books, selectedFilters]);
  
    const currentPagination = activeTab === 'books' ? bookPagination : packPagination;
    const currentLoading = activeTab === 'books' ? bookLoading : packLoading;
    // Compute total pages robustly: backend may return `pages`, `totalPages`, or `total`+`limit`
    const totalPages = currentPagination?.pages
      || currentPagination?.totalPages
      || (currentPagination?.total && currentPagination?.limit ? Math.ceil(currentPagination.total / currentPagination.limit) : 1);
  
    // Determine packs to show (slice if backend returned more items than limit)
    const serverLimit = packPagination?.limit || 10;
    const displayedPacks = Array.isArray(packs) && packs.length > serverLimit
      ? packs.slice((page - 1) * serverLimit, page * serverLimit)
      : packs;
  
    return (
      <div className="flex flex-col md:flex-row p-5 sm:p-10 md:p-20 font-sans">
        
        {/* Mobile Filter Toggle Button */}
        <div className="md:hidden flex justify-center mb-4">
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            {isFilterOpen ? 'Fermer les filtres' : 'Ouvrir les filtres'}
          </button>
        </div>
        
        {/* Filters Sidebar - Now responsive */}
        <div className={`w-full md:w-1/4 md:mr-10 ${isFilterOpen ? 'block' : 'hidden'} md:block mb-6 md:mb-0`}>
          {/* Tab Selection */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Type de Contenu</h3>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  setActiveTab('books');
                  setPage(1);
                }}
                className={`p-3 rounded-lg text-left transition-colors ${
                  activeTab === 'books' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                📚 Livres Individuels
              </button>
              <button
                onClick={() => {
                  setActiveTab('packs');
                  setPage(1);
                }}
                className={`p-3 rounded-lg text-left transition-colors ${
                  activeTab === 'packs' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                📦 Packs de Livres
              </button>
            </div>
          </div>
  
          {/* Filters for Books */}
          {activeTab === 'books' && (
            <div className="bg-white rounded-lg shadow-md p-4">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Filtres</h3>
              {Object.keys(grades).map(level => (
                <div key={level} className="mb-4">
                  <div className="text-gray-700 font-medium mb-2">{level}</div>
                  <div className="mt-2">
                    {grades[level].map(year => (
                      <label key={`${level}-${year}`} className="flex items-center py-1 cursor-pointer">
                        <input
                          type="checkbox"
                          className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 mr-3"
                          checked={selectedFilters[level]?.includes(year) || false}
                          onChange={() => handleCheckboxChange(level, year)}
                        />
                        <span className="text-sm text-gray-600">{year}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
  
        {/* Products Grid */}
        <div className="w-full md:w-3/4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {currentLoading ? (
              <div className="col-span-2 sm:col-span-3 md:col-span-2 lg:col-span-3 text-center text-lg mt-10">
                جاري التحميل...
              </div>
            ) : activeTab === 'books' ? (
              filteredBooks.length > 0 ? (
                filteredBooks.map((book) => (
                  <BookCard key={book._id || book.id} product={book} onOpenModal={openModal} />
                ))
              ) : (
                <div className="col-span-2 sm:col-span-3 md:col-span-2 lg:col-span-3 text-center text-lg mt-10">
                  لا توجد نتائج مطابقة للبحث
                </div>
              )
            ) : (
              displayedPacks && displayedPacks.length > 0 ? (
                displayedPacks.map((pack) => (
                  <PackCard key={pack._id} pack={pack} onOpenModal={openModal} />
                ))
              ) : (
                <div className="col-span-2 sm:col-span-3 md:col-span-2 lg:col-span-3 text-center text-lg mt-10">
                  لا توجد حزم متاحة
                </div>
              )
            )}
          </div>
  
          {/* Pagination */}
          {currentPagination && totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <button
                className="px-4 py-2 mx-2 bg-gray-300 rounded"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                السابق
              </button>
              <span className="px-4 py-2">صفحة {page} من {totalPages}</span>
              <button
                className="px-4 py-2 mx-2 bg-gray-300 rounded"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                التالي
              </button>
            </div>
          )}
        </div>
  
        {/* Add to Cart Modal */}
        <AddToCartModal isOpen={modalOpen} onClose={closeModal} selectedProduct={selectedProduct} />
      </div>
    );
  }
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import BookCard from './BookCard';
import AddToCartModal from './AddToCartModal';
import { useBook } from '../contexts/BookContext'; 
import { useCategory } from '../contexts/CategoryContext';

export default function ProductGrid() {
  const { level, grade, categoryId } = useParams();
  const { books, loading: bookLoading, error: bookError, fetchBooksBySubject, pagination,setPagination, fetchAllBooks } = useBook();
  const { getCategoriesByParent, loading: categoryLoading, categories } = useCategory();
  const [selectedFilter, setSelectedFilter] = useState(null);
  // Pagination state for main and subcategory books
  const [currentPage, setCurrentPage] = useState(pagination.page || 1);
  useEffect(() => {
    setCurrentPage(pagination.page || 1);
  }, [pagination.page]);
  // Reset subCategoryPage to 1 when filter changes
  useEffect(() => {
    setSubCategoryPage(1);
  }, [selectedFilter]);
  const [subCategoryBooks, setSubCategoryBooks] = useState([]);
  const [subCategoryPagination, setSubCategoryPagination] = useState({ page: 1, pages: 1 });
  const [subCategoryPage, setSubCategoryPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [categoryBooks, setCategoryBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(false);
  const [booksError, setBooksError] = useState(null);
  const [subCategories, setSubCategories] = useState([]);

  const isCategoryRoute = categoryId !== undefined;

  useEffect(() => {
    if (isCategoryRoute && categoryId) {
      fetchCategoryBooks(currentPage);
      fetchSubCategories();
    }
  }, [categoryId, isCategoryRoute, currentPage]);

  const fetchCategoryBooks = async (page = 1) => {
    setBooksLoading(true);
    setBooksError(null);
    try {
      const response = await fetchBooksBySubject(categoryId, { page });
      setCategoryBooks(response.data || []);
      setPagination(response.pagination || { page: 1, pages: 1 });
    } catch (error) {
      setBooksError(error);
      setCategoryBooks([]);
      setPagination({ page: 1, pages: 1 });
    } finally {
      setBooksLoading(false);
    }
  };

    const fetchSubCategories = async () => {
      try {
        const res = await getCategoriesByParent(categoryId);
        setSubCategories(res);
      } catch (error) {
        setSubCategories([]);
      }
    };

  const openModal = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedProduct(null);
  };

  const getFilterLabels = () => {
      if (isCategoryRoute && subCategories.length > 0) {
        // Extract just the "شعبة" part from the full category names
        return subCategories.map(cat => {
          const name = cat.name;
          // Extract the part after the last " - " which contains the شعبة
          const parts = name.split(' - ');
          return parts.length > 1 ? parts[parts.length - 1] : name;
        });
      }
      if (subCategories.length > 0) {
        // Get subject categories (children of the current category or related categories)
        return subCategories
          .filter(cat => cat.name.includes('شعبة'))
          .map(cat => {
            const name = cat.name;
            const parts = name.split(' - ');
            return parts.length > 1 ? parts[parts.length - 1] : name;
          });
      }
      // Fallback to hardcoded filters
      return [
        "شعبة العلوم التجريبية",
        "شعبة الاقتصاد والتصرف",
        "شعبة العلوم التقنية",
        "شعبة الرياضيات",
        "شعبة علوم الإعلامية",
        "شعبة الرياضة",
        "شعبة الآداب",
      ];
  };

  const filterLabels = getFilterLabels();
  
  const shouldShowFilter = isCategoryRoute 
    ? (subCategories.length > 0 && !categories.find(cat => cat._id === categoryId)?.name?.includes('سنة أولى ثانوي'))
    : (level === 'secondary' && parseInt(grade) >= 2);

  // Fetch books for selected subcategory
  useEffect(() => {
    if (isCategoryRoute && selectedFilter !== null && subCategories.length > 0) {
      const selectedSubCat = subCategories[selectedFilter];
      if (selectedSubCat && selectedSubCat._id) {
        setBooksLoading(true);
        setBooksError(null);
        fetchBooksBySubject(selectedSubCat._id, { page: subCategoryPage })
          .then(response => {
            if (response.data) {
              setSubCategoryBooks(response.data);
              setSubCategoryPagination(response.pagination || { page: 1, pages: 1 });
            } else {
              setSubCategoryBooks([]);
              setSubCategoryPagination({ page: 1, pages: 1 });
            }
          })
          .catch(error => {
            setBooksError(error);
            setSubCategoryBooks([]);
            setSubCategoryPagination({ page: 1, pages: 1 });
          })
          .finally(() => {
            setBooksLoading(false);
          });
      }
    } else {
      setSubCategoryBooks([]);
      setSubCategoryPagination({ page: 1, pages: 1 });
    }
  }, [selectedFilter, subCategories, isCategoryRoute, subCategoryPage]);

  const getTitle = () => {
    if (isCategoryRoute && categoryId) {
      const category = categories.find(cat => cat._id === categoryId);
      return category ? category.name : 'الكتب';
    }

    const gradeNumber = {
      '5': 'خامسة',
      '6': 'سادسة',
      '7': 'سابعة',
      '8': 'ثامنة',
      '9': 'تاسعة'
    }[grade] || grade;

    const levelTitle = {
      'primary': 'ابتدائي',
      'middle': 'إعدادي',
      'high': 'ثانوي',
      'secondary': 'ثانوي'
    }[level];

    return `سنة ${gradeNumber} ${levelTitle}`;
  };

  // Use subcategory books if a filter is selected, otherwise use category books or all books
  let filteredBooks = isCategoryRoute
    ? (selectedFilter !== null ? subCategoryBooks : categoryBooks)
    : books;

  // ...existing code...

  const displayedBooks = filteredBooks;
  const totalPages = selectedFilter !== null ? subCategoryPagination.pages : pagination.pages || 1;
  const pageValue = selectedFilter !== null ? subCategoryPagination.page : currentPage;
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      if (selectedFilter !== null) {
        setSubCategoryPage(newPage);
      } else {
        setCurrentPage(newPage);
        fetchAllBooks(newPage);
        fetchCategoryBooks(newPage);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }  

  // Determine loading and error states
  const loading = isCategoryRoute ? booksLoading : bookLoading;
  const error = isCategoryRoute ? booksError : bookError;

  return (
  <div className="max-w-7xl mx-auto py-12 px-2 text-center pb-32 mb-16">
      <h2 className="text-3xl font-bold mb-10">{getTitle()}</h2>

      {shouldShowFilter && filterLabels.length > 0 && (
        <div className="flex overflow-x-auto flex-nowrap gap-4 mb-2 pb-2 px-2 scrollbar-thin scrollbar-thumb-blue-700 scrollbar-track-blue-200">
          {filterLabels.map((label, index) => (
            <div
              key={index}
              onClick={() => setSelectedFilter(index)}
              className={`flex-shrink-0 rounded-xl px-6 py-3 cursor-pointer min-w-[120px] text-white transition-colors whitespace-nowrap
                ${selectedFilter === index ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-800 hover:bg-blue-700'}`}
            >
              {label}
            </div>
          ))}
        </div>
      )}

      {loading && <p>Loading books...</p>}
      {error && <p>Error loading books</p>}

      {!loading && !error && (
        <>
          <div className="grid grid-cols-3 gap-6 mx-auto">
            {displayedBooks.length > 0 ? (
              displayedBooks.map((product) => (
                <BookCard 
                  key={product.id || product._id}
                  product={product}
                  onOpenModal={openModal}
                />
              ))
            ) : (
              <p className="col-span-3 text-center text-gray-500">لا توجد كتب مطابقة للتصفية المختارة.</p>
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-3 mt-40">
              <button
                onClick={() => handlePageChange(pageValue - 1)}
                disabled={pageValue === 1}
                className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50"
              >
                السابق
              </button>

              {Array.from({ length: totalPages }, (_, idx) => {
                const pageNum = idx + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`px-3 py-1 rounded border ${
                      pageValue === pageNum
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-gray-300"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => handlePageChange(pageValue + 1)}
                disabled={pageValue === totalPages}
                className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50"
              >
                التالي
              </button>
            </div>
          )}

          <AddToCartModal 
            isOpen={modalOpen}
            onClose={closeModal}
            selectedProduct={selectedProduct}
          />
        </>
      )}
    </div>
  );
}

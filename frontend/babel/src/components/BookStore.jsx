
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useContext } from "react";
import { BookContext } from "../contexts/BookContext";
import { usePack } from "../contexts/PackContext";
import BookCard from "./BookCard";
import PackCard from "./PackCard";
import AddToCartModal from "./AddToCartModal";

export default function BookStore() {


    const { books, error, loading, pagination, fetchAllBooks, fetchBestBooks, fetchNewBooks } = useContext(BookContext);
  const { packs, loading: packLoading, fetchPacksForUser, packPagination } = usePack();
    const [bestBooks, setBestBooks] = useState([]);
    const [newBooks, setNewBooks] = useState([]);
    const [activeTab, setActiveTab] = useState('books'); // 'books' or 'packs'

    useEffect(() => {
      const loadSpecialBooks = async () => {
        const bestRes = await fetchBestBooks(1, 4);
        setBestBooks(bestRes.data || []);
        const newRes = await fetchNewBooks(1, 4);
        setNewBooks(newRes.data || []);
      };
      loadSpecialBooks();
      // Load packs as well
      fetchPacksForUser(1);
    }, []);
    // State variables for search, pagination, and filtering
    const [searchTerm, setSearchTerm] = useState("");
    // Level filter dropdown
    const filterLabels = [
      "الكل",
      "شعبة العلوم التجريبية",
      "شعبة الاقتصاد والتصرف",
      "شعبة العلوم التقنية",
      "شعبة الرياضيات",
      "شعبة علوم الإعلامية",
      "شعبة الرياضة",
      "شعبة الآداب",
    ];
    const [selectedFilter, setSelectedFilter] = useState(0); // 0 = 'الكل'
  const [currentPage, setCurrentPage] = useState(pagination?.page || packPagination?.page || 1);
    const [pageLoading, setPageLoading] = useState(false);

    // Fetch books when page changes
    useEffect(() => {
      setPageLoading(true);
      if (activeTab === 'books') {
        Promise.resolve(fetchAllBooks(currentPage)).finally(() => setPageLoading(false));
      } else {
        const serverLimit = packPagination?.limit || 10;
        Promise.resolve(fetchPacksForUser(currentPage, serverLimit)).finally(() => setPageLoading(false));
      }
    }, [currentPage, activeTab]);

    // Keep currentPage in sync with server pagination when viewing packs
    useEffect(() => {
      if (activeTab === 'packs' && packPagination && typeof packPagination.page === 'number') {
        if (packPagination.page !== currentPage) setCurrentPage(packPagination.page);
      }
    }, [packPagination, activeTab]);

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const openModal = (product) => {
      setSelectedProduct(product);
      setModalOpen(true);
    };
    const navigate = useNavigate();
    const closeModal = () => {
      setModalOpen(false);
      setSelectedProduct(null);
    };

    // Filter all books, then paginate client-side only if filter/search is applied
    const isFiltered = searchTerm.trim() !== "" || selectedFilter !== 0;
    const limit = pagination?.limit || 9;
    let totalPages = 1;
    let currentProducts = [];

    if (activeTab === 'books') {
      if (isFiltered) {
        const allFilteredBooks = (books || []).filter((p) => {
          const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
          let matchesLabel = true;
          if (selectedFilter !== 0) {
            const selectedLabel = filterLabels[selectedFilter];
            matchesLabel = Array.isArray(p.level)
              ? p.level.includes(selectedLabel)
              : (typeof p.level === 'string' && p.level.includes(selectedLabel));
          }
          return matchesSearch && matchesLabel;
        });
        totalPages = Math.max(1, Math.ceil(allFilteredBooks.length / limit));
        currentProducts = allFilteredBooks.slice((currentPage - 1) * limit, currentPage * limit);
      } else {
        totalPages = pagination?.pages || pagination?.totalPages || 1;
        currentProducts = books || [];
      }
    } else {
      // packs tab
      const serverLimit = packPagination?.limit || 10;
      totalPages = packPagination?.pages || packPagination?.totalPages || 1;
      // If backend returns full list for some reason, slice by pagination; otherwise use returned data
      if (Array.isArray(packs) && packs.length > serverLimit) {
        currentProducts = packs.slice((currentPage - 1) * serverLimit, currentPage * serverLimit);
      } else {
        currentProducts = packs || [];
      }
    }

  const serverLimit = packPagination?.limit || 10;

  return (
    <div className="flex flex-col lg:flex-row-reverse pt-20 lg:pt-35" dir="rtl">
      {/* Sidebar for large screens */}
      <div className="hidden lg:block w-full lg:pl-20 px-4 mb-8 lg:mb-0">
        <div className="space-y-5 lg:space-y-7">
          <h2 className="text-4xl whitespace-nowrap pb-5 font-bold mb-4 text-right">أفضل الكتب المدرسية</h2>
          {bestBooks.length > 0 ? bestBooks.map((book) => (
            <div key={book._id} className="bg-[#0099B0] rounded-2xl flex flex-row-reverse lg:h-30 lg:w-90 items-center p-4">
              <img src={book.cover_image} alt={book.title} className="bg-white w-16 h-16 lg:h-25 lg:w-28 lg:-translate-x-2 mt-2 mb-2 rounded-xl object-cover" />
              <div className="flex-1 text-right px-3">
                <h3 className="text-lg font-bold mb-1">{book.title}</h3>
                <p className="text-gray-100 text-sm mb-1">{book.author}</p>
              </div>
            </div>
          )) : <p className="text-teal-600 whitespace-nowrap text-2xl">لا توجد كتب</p>}
          <p className="text-teal-600 whitespace-nowrap text-2xl cursor-pointer" onClick={() => navigate('/books/best')}>رؤية المزيد</p>

          <h2 className="text-4xl pb-5 font-bold mb-4 whitespace-nowrap pt-7 text-right">كتب جديدة</h2>
          {newBooks.length > 0 ? newBooks.map((book) => (
            <div key={book._id} className="bg-[#0099B0] rounded-2xl flex flex-row-reverse lg:h-30 lg:w-90 items-center p-4">
              <img src={book.cover_image} alt={book.title} className="bg-white w-16 h-16 lg:h-25 lg:w-28 lg:-translate-x-2 mt-2 mb-2 rounded-xl object-cover" />
              <div className="flex-1 text-right px-3">
                <h3 className="text-lg font-bold mb-1">{book.title}</h3>
                <p className="text-gray-100 text-sm mb-1">{book.author}</p>
              </div>
            </div>
          )) : <p className="text-teal-600 whitespace-nowrap text-2xl">لا توجد كتب</p>}
          <p className="text-teal-600 whitespace-nowrap text-2xl cursor-pointer" onClick={() => navigate('/books/new')}>رؤية المزيد</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full lg:w-3/4 p-4">
        {/* Search and Filter */}
  <div className="flex lg:translate-y-15 flex-col sm:flex-row items-center gap-4 sm:gap-6 lg:gap-45 mb-12">
          <div className="w-full sm:w-2/3 lg:w-1/2 mr-4 ml-5">
            {/* Mobile / small: inline input + button */}
            <div className="block lg:hidden">
              <div className="flex items-center w-full">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder={activeTab === 'books' ? "ابحث عن كتاب..." : "البحث غير متاح للحزم"}
                    className={`border border-none placeholder-gray-700 placeholder:text-xl bg-gray-100 rounded-xl p-4 w-full text-right pr-12 ${
                      activeTab === 'packs' ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                    value={searchTerm}
                    disabled={activeTab === 'packs'}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5 text-gray-700 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <circle cx="11" cy="11" r="7" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </div>
                <button
                  onClick={() => setSearchTerm(searchTerm)}
                  disabled={activeTab === 'packs'}
                  className={`ml-3 h-10 px-3 bg-blue-800 text-white rounded-xl ${activeTab === 'packs' ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  بحث
                </button>
              </div>
            </div>
            {/* Large screens: keep original absolute-positioned button/layout */}
            <div className="hidden lg:block">
              <div className="relative w-full lg:translate-y-3 lg:pr-20 lg:w-[700px]">
                <input
                  type="text"
                  placeholder={activeTab === 'books' ? "ابحث عن كتاب..." : "البحث غير متاح للحزم"}
                  className={`border border-none placeholder-gray-700 placeholder:text-xl bg-gray-100 rounded-xl p-5 w-full lg:w-175 text-right pr-12 ${
                    activeTab === 'packs' ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  value={searchTerm}
                  disabled={activeTab === 'packs'}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className=" top-1/2 right-4 lg:-translate-x-2 lg:-translate-y-11 w-6 h-6 text-gray-700 pointer-events-none"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <circle cx="11" cy="11" r="7" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <button
                onClick={() => setSearchTerm(searchTerm)}
                className="absolute lg:-translate-x-170 md:-translate-x-90 -translate-x-50 border border-none h-12 w-24 top-1/2 -translate-y-1/2 bg-blue-800 text-white px-4 py-2 rounded-xl"
              >
                بحث 
              </button>
            </div>
          </div>
          <div className="relative w-full lg:-translate-x-12 sm:w-1/3 lg:w-64">
            <select
              className={`appearance-none border border-none text-xl bg-gray-100 rounded-lg w-full h-16 pl-10 pr-4 ${
                activeTab === 'packs' ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              value={selectedFilter}
              disabled={activeTab === 'packs'}
              onChange={(e) => { setSelectedFilter(Number(e.target.value)); setCurrentPage(1); }}
            >
              {filterLabels.map((label, idx) => (
                <option key={idx} value={idx}>{label}</option>
              ))}
            </select>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="absolute top-1/2 left-3 -translate-y-1/2 w-5 h-5 text-gray-600 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Tabs for Books and Packs */}
        <div className="flex justify-center mb-8">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => {
                setActiveTab('books');
                setCurrentPage(1);
              }}
              className={`px-6 py-3 rounded-lg transition-colors ${
                activeTab === 'books' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-700 hover:bg-gray-200'
              }`}
            >
              📚 الكتب
            </button>
            <button
              onClick={() => {
                setActiveTab('packs');
                setCurrentPage(1);
              }}
              className={`px-6 py-3 rounded-lg transition-colors ${
                activeTab === 'packs' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-700 hover:bg-gray-200'
              }`}
            >
              📦 الحزم
            </button>
          </div>
        </div>

  {/* Product Grid */}
  <div className={`grid ${activeTab === 'packs' ? 'gap-0' : 'gap-x-3 gap-y-6'} px-4 lg:pl-32 lg:pr-5 ${
    'grid-cols-2 md:grid-cols-3 lg:grid-cols-3'
  }`}>
          {(activeTab === 'books' ? pageLoading : packLoading) ? (
            <div className="col-span-3 flex justify-center items-center py-12">
              <svg className="animate-spin h-12 w-12 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
              </svg>
            </div>
          ) : activeTab === 'books' ? (
            currentProducts.length > 0 ? (
              currentProducts.map((product, i) => (
                <BookCard 
                  key={product._id ?? product.id ?? `product-${i}`}
                  product={product}
                  onOpenModal={openModal}
                />
              ))
            ) : (
              <p className="col-span-3 text-center text-gray-500">لا توجد نتائج</p>
            )
          ) : (
            currentProducts.length > 0 ? (
              currentProducts.map((pack) => (
                <PackCard 
                  key={pack._id}
                  pack={pack}
                  onOpenModal={openModal}
                />
              ))
            ) : (
              <p className="col-span-3 text-center text-gray-500">لا توجد حزم متاحة</p>
            )
          )}
        </div>


        {/* Pagination - adjust for mobile */}
        {totalPages > 1 && (
          <div className="flex lg:flex-nowrap flex-wrap justify-center pt-10 pb-8 items-center mt-6 gap-2">
            <button
              disabled={currentPage === 1}
                onClick={() => {
                  const newPage = currentPage - 1;
                  setCurrentPage(newPage);
                  if (activeTab === 'books') fetchAllBooks(newPage);
                  else fetchPacksForUser(newPage, serverLimit);
                }}
              className="px-3 py-1 sm:px-4 sm:py-2 bg-white border border-gray-400 rounded-l focus:outline-none disabled:opacity-50"
            >
              السابق
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => {
                  setCurrentPage(i + 1);
                  if (activeTab === 'books') fetchAllBooks(i + 1);
                  else fetchPacksForUser(i + 1, serverLimit);
                }}
                className={
                  `px-2 py-1 sm:px-4 sm:py-2 border border-gray-400 focus:outline-none ${
                    currentPage === i + 1 ? 'bg-blue-600 text-white' : 'bg-white text-gray-800'
                  }`
                }
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
                onClick={() => {
                  const newPage = currentPage + 1;
                  setCurrentPage(newPage);
                  if (activeTab === 'books') fetchAllBooks(newPage);
                  else fetchPacksForUser(newPage, serverLimit);
                }}
              className="px-3 py-1 sm:px-4 sm:py-2 bg-white border border-gray-400 rounded-r focus:outline-none disabled:opacity-50"
            >
              التالي
            </button>
          </div>
        )}

        {/* Section under product grid for mobile */}
        <div className="block lg:hidden w-full px-4 mb-8">
          <div className="space-y-5">
            <h2 className="text-4xl whitespace-nowrap pb-5 font-bold mb-4 text-right">أفضل الكتب المدرسية</h2>
            {bestBooks.length > 0 ? bestBooks.map((book) => (
              <div key={book._id} className="bg-[#0099B0] rounded-2xl flex flex-row-reverse items-center p-4">
                <img src={book.cover_image} alt={book.title} className="bg-white w-16 h-16 mt-2 mb-2 rounded-xl object-cover" />
                <div className="flex-1 text-right px-3">
                  <h3 className="text-lg font-bold mb-1">{book.title}</h3>
                  <p className="text-gray-100 text-sm mb-1">{book.author}</p>
                </div>
              </div>
            )) : <p className="text-teal-600 whitespace-nowrap text-2xl">لا توجد كتب</p>}
            <p className="text-teal-600 whitespace-nowrap text-2xl cursor-pointer" onClick={() => navigate('/books/best')}>رؤية المزيد</p>

            <h2 className="text-4xl pb-5 font-bold mb-4 whitespace-nowrap pt-7 text-right">كتب جديدة</h2>
            {newBooks.length > 0 ? newBooks.map((book) => (
              <div key={book._id} className="bg-[#0099B0] rounded-2xl flex flex-row-reverse items-center p-4">
                <img src={book.cover_image} alt={book.title} className="bg-white w-16 h-16 mt-2 mb-2 rounded-xl object-cover" />
                <div className="flex-1 text-right px-3">
                  <h3 className="text-lg font-bold mb-1">{book.title}</h3>
                  <p className="text-gray-100 text-sm mb-1">{book.author}</p>
                </div>
              </div>
            )) : <p className="text-teal-600 whitespace-nowrap text-2xl">لا توجد كتب</p>}
            <p className="text-teal-600 whitespace-nowrap text-2xl cursor-pointer" onClick={() => navigate('/books/new')}>رؤية المزيد</p>
          </div>
        </div>
      </div>

      {/* Modal remains the same */}
      <AddToCartModal 
        isOpen={modalOpen}
        onClose={closeModal}
        selectedProduct={selectedProduct}
      />
    </div>
  );
}

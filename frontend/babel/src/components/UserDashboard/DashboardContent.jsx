import { FiBook, FiFileText, FiStar, FiLock, FiHeart } from "react-icons/fi";
import { MdOutlineLibraryBooks, MdPlayCircleOutline } from "react-icons/md";
import React, { useState, useEffect, useContext } from "react";
import { PurchaseContext } from "../../contexts/PurchaseContext";
import { useBook } from "../../contexts/BookContext";
import { useNavigate } from "react-router-dom";
import BookReader from "./BookReader";
import AddToCartModal from "../AddToCartModal";
import model from "../../assets/5d33fe4b04c55a774aa8946bef8c415f1671d7b3.png";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import FavoriteBooks from "./FavoriteBooks"; // Import the new component
import ProgressStats from "./ProgressStats";
import statbg1 from "../../assets/stat1.png";
import statbg2 from "../../assets/stat2.png";
import statbg3 from "../../assets/stat3.png";
import statbg4 from "../../assets/stat4.png";
export default function DashboardContent() {
  const today = new Date();
  const { getPersonalUserPurchaseHistory } = useContext(PurchaseContext);
  const { fetchBooksUserNoAccess } = useBook();
  const [userPurchases, setUserPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lockedBooks, setLockedBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [currentView, setCurrentView] = useState('main'); // New state for view management

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const navigate = useNavigate();
  const [favorites, setFavorites] = useState(
    JSON.parse(localStorage.getItem("favorites") || "[]")
  );

  const toggleFavorite = (bookId) => {
    let updatedFavorites;
    if (favorites.includes(bookId)) {
      updatedFavorites = favorites.filter((id) => id !== bookId);
    } else {
      updatedFavorites = [...favorites, bookId];
    }
    setFavorites(updatedFavorites);
    localStorage.setItem("favorites", JSON.stringify(updatedFavorites));
  };

  const openModal = (book) => {
    setSelectedProduct(book);
    setModalOpen(true);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setModalOpen(false);
  };

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const data = await getPersonalUserPurchaseHistory();
        setUserPurchases(data.data || []);
      } catch (err) {
        setUserPurchases([]);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  useEffect(() => {
    const loadLocked = async () => {
      if (!userPurchases || userPurchases.length === 0) return;
      const first = userPurchases[0];
      if (!first.subject) return;
      try {
        const res = await fetchBooksUserNoAccess(first.subject, 1, 8);
        setLockedBooks(res.data || []);
      } catch (err) {
        setLockedBooks([]);
      }
    };
    loadLocked();
  }, [userPurchases]);

  const purchasedBooks = (userPurchases || []).filter(
    (book, idx, arr) => book && arr.findIndex((b) => b._id === book._id) === idx
  );

  const allBookProgress = JSON.parse(localStorage.getItem("bookProgress")) || {};
  const completedBooksCount = purchasedBooks.filter((book) => {
    const progress = allBookProgress[book._id] || {};
    const videoIds = Object.keys(progress);
    if (videoIds.length === 0) return false;
    return videoIds.every((vidId) => progress[vidId] === 100);
  }).length;

  const filteredBooks = selectedCourse
    ? purchasedBooks.filter(book => book.course === selectedCourse)
    : purchasedBooks;

  const allAvailableBooks = purchasedBooks.concat(lockedBooks.filter(
    (lb) => !(purchasedBooks || []).some((pb) => pb._id === lb._id)
  ));

  const uniqueCoursesForVideos = [
    ...new Set(allAvailableBooks.map(book => book.course).filter(Boolean))
  ];

  const filteredVideos = selectedCourse
    ? allAvailableBooks.filter(book => book.course === selectedCourse)
    : allAvailableBooks;

  const handleSavedBooksClick = () => {
    setCurrentView('savedBooks');
  };

  const handleReturnToMain = () => {
    setCurrentView('main');
  };

  return (
    <div className="p-4  font-sans">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left Sidebar */}
        <div className="order-2 md:order-1 col-span-12 md:col-span-3 md:w-65 flex flex-col gap-4">
          {/* Calendar */}
          <div className="bg-white rounded-xl p-4 shadow">
            <Calendar
              tileClassName={({ date, view }) => {
                if (
                  view === "month" &&
                  date.getDate() === today.getDate() &&
                  date.getMonth() === today.getMonth() &&
                  date.getFullYear() === today.getFullYear()
                ) {
                  return "today-red";
                }
              }}
            />
            <style jsx>{`
              .react-calendar {
                border: none !important;
              }
              .react-calendar__tile {
                border: none !important;
              }
              .today-red {
                background-color: #ef4444 !important;
                color: white !important;
                border-radius: 9999px !important;
              }
              .react-calendar__tile:hover {
                background-color: #f3f4f6 !important;
              }
            `}</style>
          </div>

          {/* Progress Card */}
          <ProgressStats userPurchases={userPurchases} />
        </div>

        {/* Main Content */}
        <div className="order-1 md:order-2 col-span-12 md:col-span-9 flex flex-col gap-4">
          {selectedBook ? (
            <div className="w-full">
              <BookReader
                book={selectedBook}
                onClose={() => setSelectedBook(null)}
              />
            </div>
          ) : (
            <>
              {currentView === 'main' ? (
                <>
                  {/* Hero Banner */}
                  <div className="bg-blue-800 text-white rounded-xl p-4 md:p-6 flex flex-col md:flex-row justify-between items-center h-auto">
                    <img
                      src={model}
                      alt="Promo"
                      className="rounded-lg h-60 md:h-80 lg:h-60"
                    />
                    <div className="text-center md:text-right mt-4 md:mt-0">
                      <h2 className="text-xl md:text-3xl font-bold">شاهد دوراتك الان</h2>
                      <p className="mt-1 text-sm md:text-lg text-gray-300">
                        ابدأ الآن واكتشف خصومات تصل إلى 25% على منتجات مختارة
                      </p>
                      <button className="mt-4 w-28 md:w-35 bg-yellow-200 text-black px-4 py-2 rounded-2xl font-semibold">
                        ابدأ الآن
                      </button>
                    </div>
                  </div>

                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      {
                        text: "الكتب المكتملة",
                        color: "bg-yellow-400",
                        value: completedBooksCount,
                        bg: statbg1,
                      },
                      {
                        text: "الكتب المحفوظة",
                        color: "bg-green-400",
                        value: JSON.parse(localStorage.getItem('favorites') || '[]').length,
                        
                        bg:statbg3,
                        action: handleSavedBooksClick // New click handler
                      },
                      {
                        text: "الاختبارات المتاحة",
                        color: "bg-blue-400",
                        action: () => navigate("/user/dashboard", { state: { section: "letter" } }),
                        bg:statbg2,
                        
                      },
                      {
                        text: "المعدل الدراسي",
                        color: "bg-purple-400",
                        locked: true,
                        bg: statbg4,
                        
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        onClick={!card.locked ? card.action : undefined}
                        className={`
                          ${card.color} text-white p-4 rounded-xl flex flex-col justify-center  h-28 md:h-50
                          ${card.action && !card.locked ? "cursor-pointer" : ""}
                          ${card.locked ? "opacity-60 cursor-not-allowed" : ""}
                        `}
                        style={{
                          backgroundImage: `url(${card.bg})`,
                          backgroundSize: "cover",
                          backgroundPosition: "center"
                        }}
                      >
                        <div className="flex flex-col items-end">
                          {card.icon}
                          {card.value !== undefined && (
                            <span className="pr-5 text-3xl font-bold mt-3 mb-4">{card.value}</span>
                          )}
                          <span className="font-bold text-lg">{card.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Purchased Books Section */}
                  <h3 className="mt-6 font-bold text-right text-xl md:text-2xl text-blue-700">
                    كتبي المشتراة
                  </h3>
                  <div className="flex justify-center md:justify-start">
                    <div className="flex flex-row gap-4 md:gap-6 overflow-x-auto py-2">
                      {loading ? (
                        <div className="text-center w-full">جاري التحميل...</div>
                      ) : filteredBooks.length === 0 ? (
                        <div className="text-center w-full min-w-full">لا توجد كتب مشتراة في هذا القسم.</div>
                      ) : (
                        filteredBooks.map((book) => (
                          <div
                            key={book._id}
                            onClick={() => setSelectedBook(book)}
                            className="relative min-w-[160px] max-w-[180px] bg-white rounded-xl shadow p-3 flex flex-col items-center cursor-pointer hover:shadow-lg border-1 border-black"
                          >
                            <img
                              src={book.cover_image}
                              alt={book.title}
                              className="w-24 h-32 object-cover rounded mb-2"
                            />
                            <div
                              className="absolute top-2 right-2 z-10 cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation(); // prevent opening book
                                toggleFavorite(book._id);
                              }}
                            >
                              <FiHeart
                                size={20}
                                className={favorites.includes(book._id) ? "text-red-500" : "text-gray-300"}
                              />
                            </div>
                            <div className="font-bold text-sm text-center mb-1">
                              {book.title}
                            </div>
                            <div className="text-xs text-gray-500 text-center">
                              {book.author}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* All Videos Section */}
                  <h3 className="mt-6 font-bold text-right text-xl md:text-2xl text-blue-700">
                    جميع الدورات
                  </h3>
                  <div className="flex overflow-x-auto gap-2 py-2">
                    <button
                      onClick={() => setSelectedCourse(null)}
                      className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 ${
                        selectedCourse === null
                          ? "bg-blue-800 text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      جميع الدورات
                    </button>
                    {uniqueCoursesForVideos.map((course, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedCourse(course)}
                        className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 ${
                          selectedCourse === course
                            ? "bg-blue-800 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                      >
                        {course}
                      </button>
                    ))}
                  </div>

                  {/* The section for 'All Videos' has been changed from a flex-wrap to a flex-row with horizontal scrolling */}
                  <div className="flex flex-row overflow-x-auto gap-3 md:gap-5 py-2">
                    {filteredVideos.length > 0 ? (
                      filteredVideos.map((book) => {
                        const isPurchased = purchasedBooks.some(pb => pb._id === book._id);
                        if (isPurchased) {
                          return (
                            <div
                              key={`p-${book._id}`}
                              onClick={() => setSelectedBook(book)}
                              className="border-1 border-black min-w-[160px] max-w-[180px] bg-white rounded-xl shadow p-3 flex flex-col items-center cursor-pointer hover:shadow-lg"
                            >
                              <img
                                src={book.cover_image}
                                alt={book.title}
                                className="w-24 h-32 object-cover rounded mb-2"
                              />
                              <div className="font-bold text-sm text-center mb-1">
                                {book.title}
                              </div>
                              <div className="text-xs text-gray-500 text-center">
                                {book.author}
                              </div>
                            </div>
                          );
                        } else {
                          return (
                            <div
                              key={`l-${book._id}`}
                              onClick={() => openModal(book)}
                              className="border-1 border-black group min-w-[160px] max-w-[180px] bg-white rounded-xl shadow p-3 flex flex-col items-center cursor-pointer hover:shadow-lg relative overflow-hidden"
                            >
                              <div className="relative w-24 h-32 mb-2">
                                <img
                                  src={book.cover_image}
                                  alt={book.title}
                                  className="w-24 h-32 object-cover rounded"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded transition-opacity duration-300">
                                  <div className="bg-blue-100/90 p-3 rounded-full border-2 border-blue-300">
                                    <FiLock className="text-blue-600" size={22} />
                                  </div>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition duration-300 rounded">
                                  <span className="bg-yellow-400 text-black font-bold px-3 py-1 rounded-lg shadow-lg">
                                    أضف إلى السلة
                                  </span>
                                </div>
                              </div>
                              <div className="font-bold text-sm text-center mb-1">
                                {book.title}
                              </div>
                              <div className="text-xs text-gray-500 text-center">
                                {book.author}
                              </div>
                            </div>
                          );
                        }
                      })
                    ) : (
                      <div className="text-center w-full">لا توجد دورات متاحة في هذا القسم.</div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-end w-full">
                    <button
                      onClick={handleReturnToMain}
                      className="flex items-center text-blue-700 font-semibold sm:pr-4 mb-4 hover:underline"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 ml-2 transform rotate-180"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                      العودة للوحة التحكم
                    </button>
                  </div>

                  {/* Render the FavoriteBooks component */}
                  <FavoriteBooks />
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      <AddToCartModal
        isOpen={modalOpen}
        onClose={closeModal}
        selectedProduct={selectedProduct}
      />
    </div>
  );
}
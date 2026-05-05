import React, { useState, useEffect, useContext } from "react";
import { useBook } from "../../contexts/BookContext";
import { FiHeart } from "react-icons/fi";

export default function FavoriteBooks() {
  const [favoriteBooks, setFavoriteBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getBookById } = useBook();

  useEffect(() => {
    const fetchFavorites = async () => {
      setLoading(true);
      try {
        const storedFavorites = JSON.parse(localStorage.getItem("favorites")) || [];
        const fetchedBooks = await Promise.all(
          storedFavorites.map(async (bookId) => {
            const book = await getBookById(bookId);
            return book.data;
          })
        );
        setFavoriteBooks(fetchedBooks.filter(book => book)); // Filter out any null or undefined results
      } catch (err) {
        console.error("Failed to fetch favorite books:", err);
        setFavoriteBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [getBookById]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-48">
        <p className="text-gray-500">جاري تحميل الكتب المفضلة...</p>
      </div>
    );
  }

  if (favoriteBooks.length === 0) {
    return (
      <div className="text-center p-8">
        <FiHeart size={40} className="text-gray-400 mx-auto mb-4" />
        <p className="text-lg text-gray-600 font-semibold">لا توجد لديك كتب مفضلة بعد</p>
        <p className="text-sm text-gray-500 mt-2">
          يمكنك إضافة الكتب التي تعجبك إلى قائمة المفضلة
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <h3 className="text-xl md:text-2xl font-bold text-blue-700 text-right mb-4">
        كتبي المفضلة
      </h3>
      {/* Container for horizontal scroll */}
      <div className="w-full overflow-x-auto pb-4">
        <div className="flex flex-row gap-4 min-w-max">
          {favoriteBooks.map((book) => (
            <div
              key={book._id}
              className="flex-shrink-0 w-40 sm:w-48 md:w-56 bg-gray-100 rounded-lg p-3 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow border-1 border-black"
            >
              <img
                src={book.cover_image}
                alt={book.title}
                className="w-24 h-32 object-cover rounded mb-2"
              />
              <div className="font-bold text-sm truncate w-full">{book.title}</div>
              <div className="text-xs text-gray-500 truncate w-full">{book.author}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
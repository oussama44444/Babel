
import React, { createContext, useContext, useState, useEffect } from 'react';
import BookService from '../services/bookService';

export const BookContext = createContext();

export const useBook = () => useContext(BookContext);

export const BookProvider = ({ children }) => {

  const [books, setBooks] = useState([]);
  const [bestBooks, setBestBooks] = useState([]);
  const [newBooks, setNewBooks] = useState([]);
  const [pagination, setPagination] = useState({});
  const [bestPagination, setBestPagination] = useState({});
  const [newPagination, setNewPagination] = useState({});
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cart, setCart] = useState([]); // Ensure cart is initialized as an array
  const [freeBooks, setFreeBooks] = useState([]);
  const [freeBooksPagination, setFreeBooksPagination] = useState({});
  const [noAccessBooks, setNoAccessBooks] = useState([]);
  const [noAccessPagination, setNoAccessPagination] = useState({});

    const getBookById = async (bookId) => {
    try {
      const res = await BookService.getBookById(bookId);
      return res;
    } catch (err) {
      setError(err);
      return null;
    }
  };
  const fetchFreeBooks = async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const res = await BookService.getFreeBooks(page, limit);
      setFreeBooks(res.data || []);
      setFreeBooksPagination(res.pagination || {});
      return res;
    } catch (err) {
      setError(err);
      return { books: [], pagination: {} };
    } finally {
      setLoading(false);
    }
  };

  const fetchBooksUserNoAccess = async (subjectId, page = 1, limit = 12) => {
    setLoading(true);
    try {
      const res = await BookService.getBooksUserNoAccess(subjectId, page, limit);
      console.log('Fetched locked books:', res);
      setNoAccessBooks(res.data || []);
      setNoAccessPagination(res.pagination || {});
      return res;
    } catch (err) {
      setError(err);
      return { books: [], pagination: {} };
    } finally {
      setLoading(false);
    }
  };
  const fetchAllBooks = async (page = 1, searchTerm = "") => {
    setLoading(true);
    try {
      const res = await BookService.getAllBooks(page, searchTerm);
      setBooks(res.data || []);
      setPagination(res.pagination || {});
      //console.log("Fetched all books:", res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllBooksAdmin = async (page = 1, searchTerm = "") => {
    setLoading(true);
    try {
      const res = await BookService.getAllBooksAdmin(page, searchTerm);
      setBooks(res.data || []);
      setPagination(res.pagination || {});
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeaturedBooks = async () => {
    setLoading(true);
    try {
      const res = await BookService.getFeaturedBooks();
      setFeaturedBooks(res.data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBooksBySubject = async (subjectId, options = {}) => {
    setLoading(true);
    try {
      ////console.log(`Fetching books for subject ${subjectId} with options`, options);
      const res = await BookService.getBooksBySubject(subjectId, options);
      return res;
    } catch (err) {
      setError(err);
      return { books: [], pagination: {} };
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product, quantity) => {
    setCart({
      product,
      quantity,
      total: product.price * quantity
    });
  };

  const addBook = async (bookData) => {
    setLoading(true);
    setError(null);
    try {
      // bookData should be FormData for file upload
      const newBook = await BookService.createBook(bookData);
      // Optionally, fetch all books again or add to state
      await fetchAllBooks();
      return newBook;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

    // Fetch new books
  const fetchNewBooks = async (page = 1, limit = 4) => {
    setLoading(true);
    try {
      const res = await BookService.getNewBooks(page, limit);
      setNewBooks(res.data || []);
      setNewPagination(res.pagination || {});
      return res;
    } catch (err) {
      setError(err);
      return { books: [], pagination: {} };
    } finally {
      setLoading(false);
    }
  };
  // Delete a book
  const deleteBook = async (bookId) => {
    setLoading(true);
    setError(null);
    try {
      await BookService.deleteBook(bookId);
      await fetchAllBooks();
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Edit/update a book
  const updateBook = async (bookId, bookData) => {
    setLoading(true);
    setError(null);
    try {
      await BookService.updateBook(bookId, bookData);
      //console.log(bookData)
      await fetchAllBooks();
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };
  // Toggle activation status of a book (admin)
  const toggleActivation = async (bookId, activated) => {
    setLoading(true);
    setError(null);
    try {
      await BookService.toggleActivation(bookId, activated);
  // Prefer admin fetch so admin can see deactivated books
  if (typeof fetchAllBooksAdmin === 'function') await fetchAllBooksAdmin();
  else await fetchAllBooks();
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };
  // Fetch best books
  const fetchBestBooks = async (page = 1, limit = 4) => {
    setLoading(true);
    try {
      const res = await BookService.getBestBooks(page, limit);
      setBestBooks(res.data || []);
      setBestPagination(res.pagination || {});
      return res;
    } catch (err) {
      setError(err);
      return { books: [], pagination: {} };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllBooks();
    fetchFeaturedBooks();
    fetchNewBooks();
    fetchBestBooks();
  }, []);

  return (
    <BookContext.Provider value={{
      books,
      bestBooks,
      newBooks,
      pagination,
      newPagination,
      bestPagination,
      featuredBooks,
      freeBooks,
      freeBooksPagination,
      loading,
      error,
      fetchNewBooks,
      setPagination,
      fetchBestBooks,
      fetchAllBooks,
      fetchFeaturedBooks,
      fetchBooksBySubject,
      fetchFreeBooks,
      fetchBooksUserNoAccess,
      addBook,
      deleteBook,
      updateBook,
      toggleActivation,
      fetchAllBooksAdmin,
      cart,
      addToCart,
      getBookById
    }}>
      {children}
    </BookContext.Provider>
  );
};

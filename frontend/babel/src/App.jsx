import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import AdminSignIn from './components/AdminSignIn';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import ContactUsPage from './pages/ContactUsPage';
import AboutUsPage from './pages/AboutUsPage';
import ServicesPage from './pages/ServicesPage';
import HomePage from './pages/HomePage';
import NewBooks from './components/NewBooks';
import BestBooks from './components/BestBooks';
import EducationLevelPage from './pages/EducationLevelPage';
import CheckoutPage from './pages/CheckoutPage';
import LevelBooks from './pages/LevelBooks';
import { CategoryProvider } from './contexts/CategoryContext';
import VideoGalleryPage from './pages/VideoGalleryPage';
import AdminDashboard from './pages/AdminDashboard/AdminDashboard';
import { AdminProvider, useAdmin } from './contexts/AdminContext';

// User Dashboard Components
import UserDashboard from './pages/UserDashboard/DashBoard';
function AppRoutes({ userToken, adminToken }) {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/signin" element={
        userToken ? (
          <Navigate to="/user/dashboard" replace />
        ) : (
          <SignInPage />
        )
      } />
      <Route path="/signup" element={
        userToken ? (
          <Navigate to="/user/dashboard" replace />
        ) : (
          <SignUpPage />
        )
      } />
      <Route path="/contact" element={<ContactUsPage />} />
      <Route path="/about" element={<AboutUsPage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/education/:level" element={<EducationLevelPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/books/:level/:grade" element={<LevelBooks />} />
      <Route path="/books/category/:categoryId" element={<LevelBooks />} />
      <Route path="/videos" element={<VideoGalleryPage />} />
      <Route path="/books/new" element={<NewBooks />} />
      <Route path="/books/best" element={<BestBooks />} />
      <Route path="/admin/signin" element={
        adminToken ? <Navigate to="/admin/dashboard" replace /> : <AdminSignIn />
      } />
      <Route path="/admin/dashboard" element={
        adminToken ? (
          <AdminDashboard />
        ) : (
          <Navigate to="/admin/signin" replace />
        )
      } />
      {/* User Dashboard Route */}
      <Route path="/user/dashboard" element={
        userToken ? (
          <UserDashboard />
        ) : (
          <Navigate to="/signin" replace />
        )
      } />
    </Routes>
  );
}

function App() {
  const [userToken, setUserToken] = useState(localStorage.getItem('user_token'));
  const [adminToken, setAdminToken] = useState(localStorage.getItem('admin_token'));

  useEffect(() => {
    const handleStorage = () => {
      setUserToken(localStorage.getItem('user_token'));
      setAdminToken(localStorage.getItem('admin_token'));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const token = localStorage.getItem('user_token');
      if (token !== userToken) setUserToken(token);
      const adminTok = localStorage.getItem('admin_token');
      if (adminTok !== adminToken) setAdminToken(adminTok);
    }, 500);
    return () => clearInterval(interval);
  }, [userToken, adminToken]);

  return (
    <CategoryProvider>
      <AdminProvider adminToken={adminToken} setAdminToken={setAdminToken}>
        <Router>
          <div className="App">
            <AppRoutes userToken={userToken} adminToken={adminToken} />
          </div>
        </Router>
      </AdminProvider>
    </CategoryProvider>
  );
}

export default App;

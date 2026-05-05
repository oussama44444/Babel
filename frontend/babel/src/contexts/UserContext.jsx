import React, { createContext, useState, useEffect } from 'react';
import { 
  getUserProfile,
  updateUserProfile, 
  loginUser, 
  registerUser,
  resetUserPassword,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from '../services/userService';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]);
  const [userPagination, setUserPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationPagination, setNotificationPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 1
  });

  useEffect(() => {
    const token = localStorage.getItem('user_token');
    if (token) {
      getUserProfile(token)
        .then((data) => {
          setUser(data);
        })
        .catch(() => {
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserProfile = async () => {
    return await getUserProfile();
  };

  const updateProfile = async (updateData) => {
    return await updateUserProfile(updateData);
  };

  const signIn = async (email, password) => {
    setError(null);
    const result = await loginUser(email, password);
    if (result.ok && result.token) {
      localStorage.setItem('user_token', result.token);
      const profile = await getUserProfile(result.token);
      setUser(profile);
      return { ok: true , email: result.email, name: result.name};
    } else {
      setError(result.error || 'فشل تسجيل الدخول. تحقق من البيانات وحاول مرة أخرى.');
      return { ok: false, error: result.error };
    }
  };

  const signUp = async (userData) => {
    setError(null);
    const result = await registerUser(userData);
    if (result?.error === 'Email address already registered') {
      setError('.البريد الإلكتروني مستخدم بالفعل. يرجى استخدام بريد آخر');
      return { ok: false, error: result.error };
    }
    if (result.ok) {
      return { ok: true };
    } else {
      setError(result.error || 'فشل التسجيل. تحقق من البيانات وحاول مرة أخرى.');
      return { ok: false, error: result.error };
    }
  };

  const fetchAllUsers = async (params = {}) => {
    setError(null);
    try {
      const data = await import('../services/adminService').then(mod => mod.getAllUsers(params));
      setUsers(data.users || []);
      setUserPagination(data.pagination || { page: 1, limit: 10, total: 0, pages: 1 });
    } catch (err) {
      setError(err);
      setUsers([]);
      setUserPagination({ page: 1, limit: 10, total: 0, pages: 1 });
    }
  };

  const resetPassword = async (email, newPassword) => {
    const result = await resetUserPassword(email, newPassword);
    return result;
  };

  // 🔔 Fetch notifications
  const fetchNotifications = async (params = {}) => {
    try {
      const result = await getUserNotifications(params);
      if (result.ok) {
        const responseData = result.data;
        setNotifications(responseData.data || []);
        setUnreadCount(responseData.unreadCount || 0);
        setNotificationPagination(responseData.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          pages: 1
        });
      }
      return result;
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
      return { ok: false, error: err.message };
    }
  };

  // 🔔 Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      //console.log('Marking as read in context:', notificationId);
      const result = await markNotificationAsRead(notificationId);
      if (result.ok) {
        // Remove notification from local state when marked as read
        setNotifications(prev =>
          prev.filter(n => n._id !== notificationId)
        );
        setUnreadCount(prev => Math.max(prev - 1, 0));
      }
      return result;
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
      return { ok: false, error: err.message };
    }
  };

  // 🔔 Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const result = await markAllNotificationsAsRead();
      if (result.ok) {
        // Clear all notifications from local state when marked as read
        setNotifications([]);
        setUnreadCount(0);
      }
      return result;
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
      return { ok: false, error: err.message };
    }
  };


  return (
    <UserContext.Provider value={{
      user,
      setUser,
      loading,
      error,
      resetPassword,
      updateProfile,
      signIn,
      signUp,
      users,
      userPagination,
      fetchUserProfile,
      fetchAllUsers,
      notifications,
      unreadCount,
      notificationPagination,
      fetchNotifications,
      markAsRead,
      markAllAsRead
    }}>
      {children}
    </UserContext.Provider>
  );
};

import React, { useContext, useEffect, useState } from 'react';
import {UserContext} from '../../contexts/UserContext';
import message from '../../assets/image-removebg-preview (1).png';
import light from '../../assets/image-removebg-preview (2).png';

export default function Notification() {
  const {
    notifications,
    notificationPagination,
    fetchNotifications,
    markAsRead,
    markAllAsRead
  } = useContext(UserContext);

  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    unreadOnly: false,
    type: ''
  });

  // Charger les notifications au montage
  useEffect(() => {
    loadNotifications(1);
  }, []);

  const loadNotifications = async (page, newFilters = filters) => {
    setLoading(true);
    try {
      await fetchNotifications({ 
        page, 
        limit: 20, 
        unreadOnly: newFilters.unreadOnly,
        type: newFilters.type || undefined
      });
      setCurrentPage(page);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    console.log('Marking as read:', id);
    await markAsRead(id);
    // Reload the current page to refresh the notification list and pagination
    await loadNotifications(currentPage);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= notificationPagination.pages && !loading) {
      loadNotifications(newPage);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
    loadNotifications(1, newFilters);
  };

  const handleMarkAllAsRead = async () => {
    if (window.confirm('هل تريد تعليم جميع الإشعارات كمقروءة؟')) {
      try {
        await markAllAsRead();
        // Reload notifications to refresh the list and pagination
        await loadNotifications(1); // Go back to first page since all notifications will be cleared
        setCurrentPage(1);
      } catch (error) {
        console.error('Error marking all as read:', error);
      }
    }
  };

  return (
    <div className="pr-15 flex flex-col items-end h-screen overflow-y-auto space-y-2 mt-5 mr-2 sm:mr-5">
      {/* Header */}
      <img
        src={message}
        className="h-16 w-16 sm:h-18 sm:w-20 sm:mr-8"
        alt=""
      />
      <h1 className="text-xl sm:text-3xl font-bold sm:-translate-x-10 text-blue-800 text-right">
        مرحباً! لديك تحديثات
      </h1>

      {/* Action buttons */}
      <div className="flex justify-end gap-4 mt-4 mb-2 w-full sm:w-auto sm:mr-8">
        <button
          onClick={handleMarkAllAsRead}
          disabled={loading || notifications.length === 0}
          className={`px-4 py-2 rounded-lg text-sm ${
            loading || notifications.length === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-green-600 text-white hover:bg-green-700'
          }`}
        >
          تعليم الكل كمقروء
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-end justify-end gap-4 mt-4 mb-6 w-full sm:w-auto sm:mr-8">
        {/* Unread only filter */}
        <label className="flex items-center gap-2 text-right">
          <span className="text-gray-700">الإشعارات غير المقروءة فقط</span>
          <input
            type="checkbox"
            checked={filters.unreadOnly}
            onChange={(e) => handleFilterChange({
              ...filters,
              unreadOnly: e.target.checked
            })}
            className="rounded"
          />
        </label>

        {/* Type filter */}
        <select
          value={filters.type}
          onChange={(e) => handleFilterChange({
            ...filters,
            type: e.target.value
          })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-right"
        >
          <option value="">جميع الأنواع</option>
          <option value="new_book">كتب جديدة</option>
          <option value="new_video">فيديوهات جديدة</option>
          <option value="purchase_confirmation">تأكيد الشراء</option>
          <option value="system">النظام</option>
          <option value="promotion">العروض</option>
        </select>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Notifications */}
      {!loading && notifications.length === 0 ? (
        <p className="text-gray-500 text-right mt-5 sm:mr-10">لا توجد إشعارات جديدة</p>
      ) : (
        !loading && notifications.map((notif) => (
          <div
            key={notif._id}
            className={`flex flex-col items-end w-full sm:w-auto sm:mr-5 ${
              !notif.read ? 'bg-blue-50 border-l-4 border-blue-500 pl-4' : ''
            } rounded-lg p-2`}
          >
            <div className="flex flex-row-reverse mt-6 sm:mt-10 sm:mr-5 items-start">
              {/* Vertical line */}
              <div className="w-px bg-black mr-2 sm:translate-x-5 sm:mr-3 sm:translate-y-7 h-12 sm:h-15"></div>

              {/* Content */}
              <div className="flex flex-col items-end max-w-full sm:max-w-lg px-2 sm:px-0">
                <div className="flex flex-row-reverse items-center">
                  <img
                    src={light}
                    className="w-5 h-7 sm:w-7 sm:h-10"
                    alt=""
                  />
                  <h1 className="font-black text-xl sm:text-3xl mt-1 sm:mt-2 mr-1">
                    {notif.title || ': الجديد'}
                    {!notif.read && (
                      <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
                    )}
                  </h1>
                </div>
                <p className="text-base sm:text-xl mt-3 sm:mt-5 text-right">
                  {notif.message || notif.description}
                </p>
                
                {/* Date and priority */}
                <div className="flex flex-col items-end mt-2 text-sm text-gray-500">
                  <span>
                    {new Date(notif.createdAt).toLocaleDateString('ar-SA', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                  {notif.priority && (
                    <span className={`px-2 py-1 rounded-full text-xs mt-1 ${
                      notif.priority === 'high' ? 'bg-red-100 text-red-800' :
                      notif.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {notif.priority === 'high' ? 'عالية' :
                       notif.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => handleMarkAsRead(notif._id)}
                  className="bg-cyan-600 rounded-2xl mt-3 sm:mt-5 text-white h-9 sm:h-10 px-4"
                >
                  تعليم كمقروء
                </button>
              </div>
            </div>
          </div>
        ))
      )}

      {/* Pagination */}
      {notificationPagination && notificationPagination.pages > 1 && (
        <div className="flex justify-center items-center mt-8 mb-4 space-x-2">
          {/* Previous button */}
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || loading}
            className={`px-4 py-2 rounded-lg ${
              currentPage === 1 || loading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            السابق
          </button>

          {/* Page numbers */}
          <div className="flex space-x-1">
            {Array.from({ length: Math.min(5, notificationPagination.pages) }, (_, i) => {
              let pageNum;
              if (notificationPagination.pages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= notificationPagination.pages - 2) {
                pageNum = notificationPagination.pages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  disabled={loading}
                  className={`px-3 py-2 rounded-lg ${
                    currentPage === pageNum
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  } ${loading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          {/* Next button */}
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === notificationPagination.pages || loading}
            className={`px-4 py-2 rounded-lg ${
              currentPage === notificationPagination.pages || loading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            التالي
          </button>
        </div>
      )}

      {/* Pagination info */}
      {notificationPagination && notificationPagination.total > 0 && (
        <div className="text-center text-gray-600 text-sm mt-2">
          صفحة {currentPage} من {notificationPagination.pages} 
          ({notificationPagination.total} إشعار)
        </div>
      )}
    </div>
  );
}


import API_URL from '../params';
import axios from 'axios';

export function getAuthHeaders() {
  const userToken = localStorage.getItem('user_token');
  return userToken ? { Authorization: `Bearer ${userToken}` } : {};
}

export async function loginUser(email, password) {
  try {
    const res = await axios.post(`${API_URL}/user/login`, { email, password }, {
      headers: { 'Content-Type': 'application/json' }
    });
    const result = res.data;
    return { ...result, token: result.jwt, ok: true };
  } catch (error) {
    const result = error.response?.data || {};
    return { error: result.error || 'Login failed', jwt: result.jwt, ok: false };
  }
}

export async function registerUser(userData) {
  try {
    const res = await axios.post(`${API_URL}/user/register`, userData, {
      headers: { 'Content-Type': 'application/json' }
    });
    const result = res.data;
    return { ...result, ok: true };
  } catch (error) {
    const result = error.response?.data || {};
    return { error: result.error, ok: false };
  }
}

export async function getUserProfile(token) {
  try {
    const res = await axios.get(`${API_URL}/profile/getalldata`, {
      headers: getAuthHeaders(token)
    });
    return res.data;
  } catch (error) {
    throw new Error('Failed to fetch profile');
  }
}

export async function updateUserProfile(updateData) {
  const url = `${API_URL}/profile/updateuser`;
  const res = await axios.put(url, updateData, { headers: getAuthHeaders() });
  return res.data;
}

export async function resetUserPassword(email, newPassword) {
  const url = `${API_URL}/profile/reset-password`;
  const res = await axios.post(url, { email, newPassword }, { headers: getAuthHeaders() });
  return res.data;
}

export async function getUserNotifications(params = {}) {
  try {
    const { page = 1, limit = 20, unreadOnly = false, type } = params;
    
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      unreadOnly: unreadOnly.toString()
    });
    
    if (type) {
      queryParams.append('type', type);
    }
    
    const res = await axios.get(`${API_URL}/notifications/unread?${queryParams}`, {
      headers: getAuthHeaders()
    });
    return { data: res.data, ok: true };
  } catch (error) {
    const result = error.response?.data || {};
    return { error: result.error || 'Failed to fetch notifications', ok: false };
  }
}

export async function markNotificationAsRead(notificationId) {
  try {
    const res = await axios.patch(
      `${API_URL}/notifications/${notificationId}/read`,
      {},
      { headers: getAuthHeaders() }
    );
    return { data: res.data, ok: true };
  } catch (error) {
    const result = error.response?.data || {};
    return { error: result.error || 'Failed to mark notification as read', ok: false };
  }
}

export async function markAllNotificationsAsRead() {
  try {
    const res = await axios.patch(
      `${API_URL}/notifications/mark-all-read`,
      {},
      { headers: getAuthHeaders() }
    );
    return { data: res.data, ok: true };
  } catch (error) {
    const result = error.response?.data || {};
    return { error: result.error || 'Failed to mark all notifications as read', ok: false };
  }
}

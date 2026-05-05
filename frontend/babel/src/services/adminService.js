// Admin sign-in function


import axios from 'axios';
import API_URL from '../params'



function getAdminHeaders() {
  const token = localStorage.getItem('admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getAllUsers(params = {}) {
  // params: { page, limit, search, role, verified }
  const query = new URLSearchParams(params).toString();
  const url = `${API_URL}/admin/getallusers${query ? `?${query}` : ''}`;
  ////console.log('User fetch query:', params, 'Query string:', query, 'Full URL:', url);
  const res = await axios.get(url, { headers: getAdminHeaders() });
  return res.data;
}
export async function signIn(email, password) {
  const url = `${API_URL}/admin/login`;
  try {
    const res = await axios.post(url, { email, password });
    //console.log('Admin sign-in response:', res.data);
    return res.data; // Should contain token and success info
  } catch (error) {
    return { success: false, error: error.response?.data?.error || 'Erreur de connexion' };
  }
}

export async function resetAdminPassword(email, newPassword) {
  const url = `${API_URL}/admin/reset-password`;
  const res = await axios.post(url, { email, newPassword }, { headers: getAdminHeaders() });
  return res.data;
}

export async function editVideo(id, updateData) {
  const url = `${API_URL}/videos/${id}`;
  const res = await axios.put(url, updateData, { headers: getAdminHeaders() });
  return res.data;
}

export async function deleteVideo(id) {
  const url = `${API_URL}/videos/${id}`;
  const res = await axios.delete(url, { headers: getAdminHeaders() });
  return res.data;
}

export async function updateAdminProfile( updateData) {
  const url = `${API_URL}/admin/update-profile`;
  const res = await axios.put(url, updateData,{ headers: getAdminHeaders() });
  return res.data;
}

export async function getAllPurchases(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = `${API_URL}/purchases${query ? `?${query}` : ''}`;
  const res = await axios.get(url, { headers: getAdminHeaders() });
  return res.data;
}

export async function getAllVideos(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = `${API_URL}/videos/getallvideos${query ? `?${query}` : ''}`;
  const res = await axios.get(url, { headers: getAdminHeaders() });
  return res.data;
}

export async function getAllBooks() {
  const res = await axios.get(`${API_URL}/books`, { headers: getAdminHeaders() });
  return res.data;
}

export async function getAdminProfile() {
  const res = await axios.get(`${API_URL}/profile/getadmindata`, { headers: getAdminHeaders() });
  return res.data;
}

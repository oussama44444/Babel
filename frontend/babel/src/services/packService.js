import API_URL from '../params';

const fetchJson = async (url, options = {}) => {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

const getAdminToken = () => localStorage.getItem('admin_token');

const PackService = {
  // Public pack routes
  getPacksForUser: (page = 1, limit = 10) => fetchJson(`${API_URL}/packs/user?page=${page}&limit=${limit}`),
  getFeaturedPacks: () => fetchJson(`${API_URL}/packs/featured`),
  searchPacks: (query, page = 1, limit = 12) => fetchJson(`${API_URL}/packs/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`),
  getPackById: (packId) => fetchJson(`${API_URL}/packs/${packId}`),

  // Admin pack routes
  getAllPacks: (page = 1, limit = 10) => fetchJson(`${API_URL}/packs?page=${page}&limit=${limit}`, {
    headers: { Authorization: `Bearer ${getAdminToken()}` }
  }),
  createPack: (data) => fetchJson(`${API_URL}/packs`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${getAdminToken()}` },
    body: data // FormData for file upload
  }),
  updatePack: (packId, data) => fetchJson(`${API_URL}/packs/${packId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${getAdminToken()}` },
    body: data // FormData for file upload
  }),
  deletePack: (packId) => fetchJson(`${API_URL}/packs/${packId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${getAdminToken()}` }
  })
};

export default PackService;

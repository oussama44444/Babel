import API_URL from '../params'
const fetchJson = async (url, options = {}) => {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

const getAdminToken = () => localStorage.getItem('admin_token');

const CategoryService = {
  getClassCategories: () => fetchJson(`${API_URL}/categories/by-names`),
  getTopLevelCategories: () => fetchJson(`${API_URL}/categories/top-level`),
  getAllCategories: () => fetchJson(`${API_URL}/categories`),
  getFlatCategories: () => fetchJson(`${API_URL}/categories/flat`),
  getHierarchicalCategories: () => fetchJson(`${API_URL}/categories/all`),
  getCategoriesByParent: (parentId) => fetchJson(`${API_URL}/categories?parent=${parentId}`),
  getBooksByCategory: (categoryId, page = 1, limit = 10, sort = 'default') => 
    fetchJson(`${API_URL}/categories/${categoryId}/books?page=${page}&limit=${limit}&sort=${sort}`),
  
  createCategory: (data) => fetchJson(`${API_URL}/categories`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getAdminToken()}` 
    },
    body: JSON.stringify(data)
  }),
  updateCategory: (categoryId, data) => fetchJson(`${API_URL}/categories/${categoryId}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getAdminToken()}` 
    },
    body: JSON.stringify(data)
  }),
  deleteCategory: (categoryId) => fetchJson(`${API_URL}/categories/${categoryId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${getAdminToken()}` }
  })
};

export default CategoryService;

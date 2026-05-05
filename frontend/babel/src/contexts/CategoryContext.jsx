import React, { createContext, useContext, useState, useEffect } from 'react';
import CategoryService from '../services/categoryService';

export const CategoryContext = createContext();

export const useCategory = () => useContext(CategoryContext);

export const CategoryProvider = ({ children }) => {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [topCategories, setTopCategories] = useState([]);
  const [hierarchicalCategories, setHierarchicalCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchClassCategories = async () => {
    setLoading(true);
    try {
      const res = await CategoryService.getClassCategories();
      setSubcategories(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllCategories = async () => {
    setLoading(true);
    try {
      const res = await CategoryService.getAllCategories();
      setCategories(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };
  const fetchTopLevelCategories = async () => {
    setLoading(true);
    try {
      const res = await CategoryService.getTopLevelCategories();
      ////console.log(res)
      setTopCategories(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHierarchicalCategories = async () => {
    setLoading(true);
    try {
      const res = await CategoryService.getHierarchicalCategories();
      setHierarchicalCategories(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const getCategoriesByParent = async (parentId) => {
    setLoading(true);
    try {
      const res = await CategoryService.getCategoriesByParent(parentId);
      return res;
    } catch (err) {
      setError(err);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const getBooksByCategory = async (categoryId, page = 1, limit = 10, sort = 'default') => {
    setLoading(true);
    try {
      const res = await CategoryService.getBooksByCategory(categoryId, page, limit, sort);
      return res;
    } catch (err) {
      setError(err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const findCategoryByName = (name) => {
    return categories.find(cat => cat.name.toLowerCase().includes(name.toLowerCase()));
  };

  const getEducationalLevelCategories = () => {
    const levelMappings = {
      'primary': ['ابتدائي', 'primary'],
      'middle': ['إعدادي', 'middle'],
      'secondary': ['ثانوي', 'secondary']
    };

    const levelCategories = {};
    
    Object.keys(levelMappings).forEach(level => {
      levelCategories[level] = flatCategories.filter(cat => 
        levelMappings[level].some(keyword => 
          cat.name.toLowerCase().includes(keyword.toLowerCase())
        )
      );
    });

    return levelCategories;
  };

  useEffect(() => {
    fetchAllCategories();
    fetchTopLevelCategories();
    fetchHierarchicalCategories();
    fetchClassCategories();
  }, []);

  return (
    <CategoryContext.Provider value={{ 
      categories, 
      hierarchicalCategories,
      loading, 
      error,
      topCategories,
      subcategories,
      fetchClassCategories,
      fetchTopLevelCategories,
      fetchAllCategories,
      fetchHierarchicalCategories,
      getCategoriesByParent,
      getBooksByCategory,
      findCategoryByName,
      getEducationalLevelCategories
    }}>
      {children}
    </CategoryContext.Provider>
  );
};

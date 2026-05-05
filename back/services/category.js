
const Category = require('../models/category');
const Book = require('../models/book');
const mongoose = require("mongoose");
// Create category or subcategory (if parent is provided)
const createCategory = async (name, parent = null) => {
  const category = new Category({ name, parent });
  return await category.save();
};
const getCategoryById = async (id) => {
  return await Category.find({ id })
    .populate("parent")
    .maxTimeMS(10000) // 10 second timeout
    .exec();
};
// Update category by id
const updateCategory = async (id, updates) => {
  return await Category.findByIdAndUpdate(id, updates, { new: true })
    .maxTimeMS(10000) // 10 second timeout
    .exec();
};
// Get categories by array of names
const getCategoriesByNames = async (names = []) => {
  if (!Array.isArray(names) || names.length === 0) return [];
  return await Category.find({ name: { $in: names } })
    .maxTimeMS(10000) // 10 second timeout
    .exec();
};

const findDescendants = async (categoryId) => {
  const children = await Category.find({ parent: categoryId })
    .maxTimeMS(10000) // 10 second timeout
    .exec();
  let descendants = [...children];
  for (const child of children) {
    const childDescendants = await findDescendants(child._id);
    descendants = descendants.concat(childDescendants);
  }
  return descendants;
};

// Delete category and all its descendants, and related products
const deleteCategory = async (id) => {
  // Find all descendant categories
  const descendants = await findDescendants(id);

  // Collect all IDs to delete (including this one)
  const allCategoryIds = descendants.map(c => c._id);
  allCategoryIds.push(id);

  // Delete all books under these categories
  await Book.deleteMany({ category: { $in: allCategoryIds } });

  // Delete all descendant categories
  await Category.deleteMany({ _id: { $in: descendants.map(c => c._id) } });

  // Delete the category itself
  return await Category.findByIdAndDelete(id);
};

// Get categories optionally filtered by parent (null for root categories)
const getCategories = async (parent = null) => {
  return await Category.find({ parent }).populate("parent");
};
const getFlatCategories = async () => {
  return await Category.find();
};

const getAllCategories = async () => {
  // Find top-level categories (parent === null), populate their parent (null in this case)
  const topCategories = await Category.find({ parent: null }).populate('parent');

  // Recursive helper to fetch children for a given category
  const fetchChildren = async (categoryId) => {
    const children = await Category.find({ parent: categoryId }).populate('parent');
    const childrenWithDescendants = await Promise.all(
      children.map(async (child) => ({
        ...child.toObject(),
        children: await fetchChildren(child._id),
      }))
    );
    return childrenWithDescendants;
  };

  // For each top-level category, fetch its descendants recursively
  const categoriesWithDescendants = await Promise.all(
    topCategories.map(async (cat) => ({
      ...cat.toObject(),
      children: await fetchChildren(cat._id),
    }))
  );

  return categoriesWithDescendants;
};
const getBooksByCategory = async (categoryId, page = 1, limit = 10, sortOrder = '') => {
    if (!categoryId) {
        return {
            books: [],
            currentPage: 1,
            totalPages: 0,
            totalBooks: 0,
            hasNextPage: false,
            hasPrevPage: false,
            nextPage: null,
            prevPage: null,
            limit: limit,
        };
    }

    try {
        const categoryObjectId = new mongoose.Types.ObjectId(categoryId);
        const descendants = await findDescendants(categoryObjectId);
        const categoryIds = descendants.map(cat => cat._id.toString());
        categoryIds.push(categoryId.toString());

        const queryCategoryIds = categoryIds.map(id => new mongoose.Types.ObjectId(id));

        const query = {
            category: { $in: queryCategoryIds },
        };

        let sort = {};
        if (sortOrder === 'priceAsc') {
            sort = { discountPrice: 1, price: 1 };
        } else if (sortOrder === 'priceDesc') {
            sort = { discountPrice: -1, price: -1 };
        } else {
            sort = { createdAt: -1 };
        }

        // --- MOVE skipIndex DEFINITION HERE ---
        const skipIndex = (page - 1) * limit; // Correct placement

        // Calculate total count for pagination metadata
        const totalBooks = await Book.countDocuments(query);
        const totalPages = Math.ceil(totalBooks / limit);

        // Find books with category in the categoryIds list, applying pagination and sorting
        const books = await Book.find(query)
            
            .sort(sort)
            .skip(skipIndex) // Now skipIndex is defined
            .limit(limit)
            .lean();

        return {
            books,
            currentPage: page,
            totalPages,
            totalBooks,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            nextPage: page < totalPages ? page + 1 : null,
            prevPage: page > 1 ? page - 1 : null,
            limit: limit,
        };
    } catch (error) {
        console.error("Error in backend service getBooksByCategory:", error);
        throw new Error(`Error fetching books by category: ${error.message}`);
    }
};

module.exports = {
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategories,
  getAllCategories,
  getFlatCategories,
  getBooksByCategory,
  getCategoriesByNames
};

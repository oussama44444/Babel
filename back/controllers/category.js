
const categoryService = require('../services/category');
const getRedisClient = require('../redis-client');
const { invalidateCache } = require('../utils/cache'); // Assuming this utility exists

exports.getCategoriesByNames = async (req, res) => {
    try {
           const names = [
                    'سنة خامسة ابتدائي',
                    'سنة سادسة ابتدائي',
                    'سنة سابعة أساسي',
                    'سنة ثامنة أساسي',
                    'سنة تاسعة أساسي',
                    'سنة أولى ثانوي',
                    'سنة ثانية ثانوي - شعبة العلوم التجريبية',
                    'سنة ثانية ثانوي - شعبة الآداب',
                    'سنة ثانية ثانوي - شعبة الاقتصاد والتصرف',
                    'سنة ثانية ثانوي - شعبة علوم الإعلامية',
                    'سنة ثالثة ثانوي - شعبة العلوم التجريبية',
                    'سنة ثالثة ثانوي - شعبة الرياضيات',
                    'سنة ثالثة ثانوي - شعبة الآداب',
                    'سنة ثالثة ثانوي - شعبة الاقتصاد والتصرف',
                    'سنة ثالثة ثانوي - شعبة التقنية',
                    'سنة ثالثة ثانوي - شعبة علوم الإعلامية',
                    'سنة رابعة ثانوي - شعبة العلوم التجريبية',
                    'سنة رابعة ثانوي - شعبة الرياضيات',
                    'سنة رابعة ثانوي - شعبة الآداب',
                    'سنة رابعة ثانوي - شعبة الاقتصاد والتصرف',
                    'سنة رابعة ثانوي - شعبة التقنية',
                    'سنة رابعة ثانوي - شعبة علوم الإعلامية'
                ];
            
        const categories = await categoryService.getCategoriesByNames(names);
        res.status(200).json(categories);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
exports.createCategory = async (req, res) => {
    try {
        const { name, parent } = req.body;
        const category = await categoryService.createCategory(name, parent);

        // Invalidate all caches that might be affected by a new category
        //await invalidateCache('all_categories');
        //await invalidateCache('flat_categories');
        //await invalidateCache('top_level_categories');
        if (parent) {
            //await invalidateCache(`categories_by_parent:${parent}`);
        } else {
            // If new category is top-level, explicitly invalidate top_level_categories
            //await invalidateCache('top_level_categories');
        }

        res.status(201).json(category);
    } catch (err) {
        console.error('Error in createCategory controller:', err); // Log the error
        res.status(400).json({ error: err.message });
    }
};

exports.getCategories = async (req, res) => {
    try {
        const parent = req.query.parent || null;
        let categories;

        // The cacheMiddleware should ideally handle the `if (req.shouldCache)` part
        // and set `res.json(JSON.parse(cachedData))` if cache hit.
        // If it's a cache miss, it should call `next()` and then this controller fetches.
        // So, this block should primarily deal with the cache miss scenario.
        categories = await categoryService.getCategories(parent);

        // If caching is enabled and it was a cache miss (req.shouldCache is true)
        
        res.json(categories);
    } catch (err) {
        console.error('Error in getCategories controller:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get categories by parent ID (from route param)
exports.getCategoriesByParent = async (req, res) => {
    try {
        const parentId = req.params.parentId;
        const categories = await categoryService.getCategories(parentId);
        res.json(categories);
    } catch (err) {
        console.error('Error in getCategoriesByParent controller:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.getFlatCategories = async (req, res) => {
    try {
        let categories;

        categories = await categoryService.getFlatCategories();

       
        res.json(categories);
    } catch (err) {
        console.error('Error in getFlatCategories controller:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.getAllCategories = async (req, res) => {
    try {
        let categories;

        categories = await categoryService.getAllCategories();

       
        res.json(categories);
    } catch (err) {
        console.error('Error in getAllCategories controller:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.getTopLevelCategories = async (req, res) => {
    try {
        let categories;

        categories = await categoryService.getCategories(null); // Get categories where parent is null

        res.json(categories);
    } catch (err) {
        console.error('Error in getTopLevelCategories controller:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.getBooksByCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const sortOrder = req.query.sort || ''; // <--- NEW: Extract sortOrder from query parameters

        let booksData;

        // Pass the sortOrder to the backend service function
        booksData = await categoryService.getBooksByCategory(id, page, limit, sortOrder); // <--- Pass sortOrder here

        // Your existing caching logic
        if (req.shouldCache && req.cacheKey && req.cacheExpiration) {
            const redisClient = await getRedisClient(); // Assuming getRedisClient is defined
            if (redisClient) {
                await redisClient.setEx(req.cacheKey, req.cacheExpiration, JSON.stringify(booksData));
            }
        }

        if (!booksData.books || booksData.books.length === 0) {
            return res.status(200).json({
                message: "No books found for this category.",
                ...booksData
            });
        }

        res.status(200).json(booksData);
    } catch (err) {
        console.error('Error in getBooksByCategory controller:', err);
        res.status(500).json({ error: `Failed to fetch books for category: ${err.message}` });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Fetch the category's current state to get its old parent
        const oldCategory = await categoryService.getCategoryById(id); // Assuming you have this service method
        if (!oldCategory) {
            return res.status(404).json({ error: 'Category not found' });
        }
        const oldParentId = oldCategory.parent ? oldCategory.parent.toString() : null; // Ensure it's a string or null

        // 2. Perform the update
        const updated = await categoryService.updateCategory(id, req.body);
        if (!updated) return res.status(404).json({ error: 'Category not found after update' });

        // 3. Invalidate caches

        // Invalidate general caches that depend on the full list
       // await invalidateCache('all_categories');
        //await invalidateCache('flat_categories');

        // Invalidate the cache for the *old* parent, if it existed
       

        // Invalidate the cache for the *new* parent, if it now exists
        
        
        res.json(updated);
    } catch (err) {
        console.error('Error in updateCategory controller:', err);
        res.status(400).json({ error: err.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        // Fetch category first to get its parent for cache invalidation
        const categoryToDelete = await categoryService.getCategoryById(id);
        if (!categoryToDelete) {
             return res.status(404).json({ error: 'Category not found' });
        }

        const oldParentId = categoryToDelete.parent; // Get parent BEFORE deletion

        const deleted = await categoryService.deleteCategory(id);
        if (!deleted) { // This check might be redundant if service throws error
            return res.status(404).json({ error: 'Category not found' });
        }

        // Invalidate caches
        await invalidateCache('all_categories');
        await invalidateCache('flat_categories');
        await invalidateCache('top_level_categories'); // A deletion might affect top level counts/lists
        if (oldParentId) {
            await invalidateCache(`categories_by_parent:${oldParentId}`);
        } else {
            await invalidateCache('top_level_categories');
        }
        await invalidateCache(`category:${id}`); // Invalidate cache for the deleted item itself

        res.json({ message: 'Category deleted successfully' });
    } catch (err) {
        console.error('Error in deleteCategory controller:', err);
        res.status(400).json({ error: err.message });
    }
};



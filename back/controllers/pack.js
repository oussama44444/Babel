const packService = require('../services/pack');

class PackController {
  /**
   * Create a new pack (Admin only)
   */
  async createPack(req, res) {
    try {
       console.log('Request body:', req.body);
       console.log('Request files:', req.files);
      let { name, description, books, price, discountPrice } = req.body;

      // Log individual field validation
      if (!name) {
        console.log('Validation failed: name is missing');
        return res.status(400).json({
          success: false,
          message: 'Name is required'
        });
      }

      if (!description) {
        console.log('Validation failed: description is missing');
        return res.status(400).json({
          success: false,
          message: 'Description is required'
        });
      }

      if (!books) {
        console.log('Validation failed: books is missing');
        return res.status(400).json({
          success: false,
          message: 'Books are required'
        });
      }

      if (!price) {
        console.log('Validation failed: price is missing');
        return res.status(400).json({
          success: false,
          message: 'Price is required'
        });
      }

    if (!req.files || req.files.length === 0) {
      console.log('Validation failed: no image files uploaded');
      return res.status(400).json({
        success: false,
        message: "At least one image is required (cover or sample page)."
      });
    }

      // Parse books JSON string if it comes from FormData
      try {
        if (typeof books === 'string') {
          books = JSON.parse(books);
          console.log('Parsed books:', books);
        }
      } catch (parseError) {
        console.log('Validation failed: books JSON parsing error:', parseError);
        return res.status(400).json({
          success: false,
          message: 'Books must be a valid JSON array'
        });
      }

      if (!Array.isArray(books) || books.length === 0) {
        console.log('Validation failed: books is not a valid array or is empty');
        return res.status(400).json({
          success: false,
          message: 'Books must be a non-empty array'
        });
      }
   const imageUrls = req.files.map(file => file.path || file.url); // depends on your imgUpload config

      const packData = {
        name,
        description,
        books,
        price: parseFloat(price),
        discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
        cover_image: imageUrls[0]// First image as cover
      };

      console.log('Pack data to create:', packData);

      const pack = await packService.createPack(packData);

      res.status(201).json({
        success: true,
        message: 'Pack created successfully',
        data: pack
      });
    } catch (error) {
      console.error('Error in createPack:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get all packs with pagination and filters
   */
  async getAllPacks(req, res) {
    try {
      const filters = {
        page: req.query.page,
        limit: req.query.limit,
        search: req.query.search,
        featured: req.query.featured === 'true',
        availability: req.query.availability !== 'false',
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder
      };

      const result = await packService.getAllPacks(filters);

      res.status(200).json({
        success: true,
        data: result.packs,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getAllPacks:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get pack by ID
   */
  async getPackById(req, res) {
    try {
      const { packId } = req.params;
      const pack = await packService.getPackById(packId);

      res.status(200).json({
        success: true,
        data: pack
      });
    } catch (error) {
      console.error('Error in getPackById:', error);
      const statusCode = error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Update pack (Admin only)
   */
  async updatePack(req, res) {
    try {
      const { packId } = req.params;
      let updateData = { ...req.body };

      // Parse books JSON string if it comes from FormData
      if (updateData.books && typeof updateData.books === 'string') {
        try {
          updateData.books = JSON.parse(updateData.books);
          console.log('Parsed books for update:', updateData.books);
        } catch (parseError) {
          console.log('Update validation failed: books JSON parsing error:', parseError);
          return res.status(400).json({
            success: false,
            message: 'Books must be a valid JSON array'
          });
        }
      }

      if (updateData.price) {
        updateData.price = parseFloat(updateData.price);
      }
      if (updateData.discountPrice) {
        updateData.discountPrice = parseFloat(updateData.discountPrice);
      }
      
      // Handle image upload from req.files (array) instead of req.file
      if (req.files && req.files.length > 0) {
        const imageUrls = req.files.map(file => file.path || file.url);
        updateData.cover_image = imageUrls[0]; // First image as cover
        console.log("Image uploaded for update:", imageUrls[0]);
      }

      const pack = await packService.updatePack(packId, updateData);

      res.status(200).json({
        success: true,
        message: 'Pack updated successfully',
        data: pack
      });
    } catch (error) {
      console.error('Error in updatePack:', error);
      const statusCode = error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Delete pack (Admin only)
   */
  async deletePack(req, res) {
    try {
      const { packId } = req.params;
      const result = await packService.deletePack(packId);

      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error('Error in deletePack:', error);
      const statusCode = error.message.includes('not found') ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get featured packs
   */
  async getFeaturedPacks(req, res) {
    try {
      const packs = await packService.getFeaturedPacks();

      res.status(200).json({
        success: true,
        data: packs
      });
    } catch (error) {
      console.error('Error in getFeaturedPacks:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Search packs
   */
  async searchPacks(req, res) {
    try {
      const { q: searchTerm } = req.query;
      if (!searchTerm) {
        return res.status(400).json({
          success: false,
          message: 'Search term is required'
        });
      }

      const options = {
        page: req.query.page,
        limit: req.query.limit
      };

      const result = await packService.searchPacks(searchTerm, options);

      res.status(200).json({
        success: true,
        data: result.packs,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in searchPacks:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  /**
   * Get packs for user (public endpoint)
   */
  async getPacksForUser(req, res) {
    try {
      const filters = {
        page: req.query.page || 1,
        limit: req.query.limit || 10,
        search: req.query.search,
        featured: req.query.featured === 'true',
        availability: true, // Only show available packs to users
        sortBy: req.query.sortBy || 'createdAt',
        sortOrder: req.query.sortOrder || 'desc'
      };

      const result = await packService.getAllPacks(filters);

      res.status(200).json({
        success: true,
        data: result.packs,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Error in getPacksForUser:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
}

module.exports = new PackController();

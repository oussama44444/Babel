const moduleService = require('../services/module');

class ModuleController {
  /**
   * Get all modules with filtering
   */
  async getAllModules(req, res) {
    try {
      const filters = {
        book: req.query.book,
        difficulty: req.query.difficulty,
        active: req.query.active,
        page: req.query.page,
        limit: req.query.limit,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder,
        search: req.query.search
      };

      const result = await moduleService.getAllModules(filters);

      res.status(200).json({
        success: true,
        data: result.modules,
        pagination: result.pagination
      });
    } catch (error) {
      console.error('Get all modules error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve modules',
        error: error.message
      });
    }
  }

  /**
   * Get modules by book ID
   */
  async getModulesByBook(req, res) {
    try {
      const { bookId } = req.params;
      const modules = await moduleService.getModulesByBook(bookId);

      res.status(200).json({
        success: true,
        data: modules
      });
    } catch (error) {
      console.error('Get modules by book error:', error);
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Failed to retrieve modules for book'
      });
    }
  }

  /**
   * Get module by ID
   */
  async getModuleById(req, res) {
    try {
      const { id } = req.params;
      const module = await moduleService.getModuleById(id);

      if (!module) {
        return res.status(404).json({
          success: false,
          message: 'Module not found'
        });
      }

      res.status(200).json({
        success: true,
        data: module
      });
    } catch (error) {
      console.error('Get module by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve module',
        error: error.message
      });
    }
  }

  /**
   * Create new module
   */
  async createModule(req, res) {
    try {
      const moduleData = req.body;
      const newModule = await moduleService.createModule(moduleData);

      res.status(201).json({
        success: true,
        message: 'Module created successfully',
        data: newModule
      });
    } catch (error) {
      console.error('Create module error:', error);
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Failed to create module'
      });
    }
  }

  /**
   * Update module
   */
  async updateModule(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const updatedModule = await moduleService.updateModule(id, updateData);

      if (!updatedModule) {
        return res.status(404).json({
          success: false,
          message: 'Module not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Module updated successfully',
        data: updatedModule
      });
    } catch (error) {
      console.error('Update module error:', error);
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Failed to update module'
      });
    }
  }

  /**
   * Delete module
   */
  async deleteModule(req, res) {
    try {
      const { id } = req.params;
      const result = await moduleService.deleteModule(id);

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Module not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Module deleted successfully'
      });
    } catch (error) {
      console.error('Delete module error:', error);
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Failed to delete module'
      });
    }
  }

  /**
   * Reorder modules within a book
   */
  async reorderModules(req, res) {
    try {
      const { bookId } = req.params;
      const { moduleOrders } = req.body; // Array of { moduleId, newOrder }

      const result = await moduleService.reorderModules(bookId, moduleOrders);

      res.status(200).json({
        success: true,
        message: 'Modules reordered successfully',
        data: result
      });
    } catch (error) {
      console.error('Reorder modules error:', error);
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Failed to reorder modules'
      });
    }
  }

  /**
   * Get module progress for a user (requires authentication)
   */
  async getModuleProgress(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id; // From auth middleware

      const progress = await moduleService.getModuleProgress(id, userId);

      res.status(200).json({
        success: true,
        data: progress
      });
    } catch (error) {
      console.error('Get module progress error:', error);
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Failed to retrieve module progress'
      });
    }
  }

  /**
   * Get videos by module ID
   */
  async getVideosByModule(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user ? req.user.id : null; // Optional authentication

      const videos = await moduleService.getVideosByModule(id, userId);

      res.status(200).json({
        success: true,
        data: videos
      });
    } catch (error) {
      console.error('Get videos by module error:', error);
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Failed to retrieve videos for module'
      });
    }
  }
}

module.exports = new ModuleController();

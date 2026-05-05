const Pack = require('../models/pack');
const Book = require('../models/book');

class PackService {
  /**
   * Create a new pack
   */
  async createPack(packData) {
    try {
      const { name, description, books, price, discountPrice, cover_image } = packData;
      console.log(packData);
      // Validate that all books exist
      const validBooks = await Book.find({ _id: { $in: books } });
      if (validBooks.length !== books.length) {
        throw new Error('One or more books not found');
      }

      // Calculate original total price and total videos
      const booksWithDetails = await Book.find({ _id: { $in: books } }).populate('videos');
      const originalTotalPrice = booksWithDetails.reduce((sum, book) => {
        return sum + (book.discountPrice || book.price);
      }, 0);
      const totalVideos = booksWithDetails.reduce((sum, book) => {
        return sum + (book.total_videos || 0);
      }, 0);

      const packPrice = discountPrice || price;
      const savings = originalTotalPrice - packPrice;

      const pack = new Pack({
        name,
        description,
        books,
        price,
        discountPrice,
        cover_image,
        original_total_price: originalTotalPrice,
        total_videos: totalVideos,
        savings: Math.max(0, savings)
      });
    

      await pack.save();
      return pack.populate('books', 'title author cover_image price discountPrice total_videos');
    } catch (error) {
      throw new Error(`Error creating pack: ${error.message}`);
    }
  }

  /**
   * Get all packs with pagination
   */
  async getAllPacks(filters = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        search,
        featured,
        availability,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = filters;

      const query = {};

      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      if (typeof featured === 'boolean') {
        query.featured = featured;
      }

      if (typeof availability === 'boolean') {
        query.availability = availability;
      }

      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      const skip = (page - 1) * limit;

      const [packs, total] = await Promise.all([
        Pack.find(query)
          .populate('books', 'title author cover_image price discountPrice total_videos')
          .sort(sort)
          .skip(skip)
          .limit(parseInt(limit)),
        Pack.countDocuments(query)
      ]);

      return {
        packs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw new Error(`Error fetching packs: ${error.message}`);
    }
  }

  /**
   * Get pack by ID
   */
  async getPackById(packId) {
    try {
      const pack = await Pack.findById(packId)
        .populate('books', 'title author cover_image price discountPrice total_videos description level course subject');
      
      if (!pack) {
        throw new Error('Pack not found');
      }

      return pack;
    } catch (error) {
      throw new Error(`Error fetching pack: ${error.message}`);
    }
  }

  /**
   * Update pack
   */
  async updatePack(packId, updateData) {
    try {
      const { books, cover_image, ...otherData } = updateData;

      const pack = await Pack.findById(packId);
      if (!pack) {
        throw new Error('Pack not found');
      }

      // If books are updated, recalculate derived fields
      if (books) {
        // Validate that all books exist
        const validBooks = await Book.find({ _id: { $in: books } });
        if (validBooks.length !== books.length) {
          throw new Error('One or more books not found');
        }

        // Calculate original total price and total videos
        const booksWithDetails = await Book.find({ _id: { $in: books } }).populate('videos');
        const originalTotalPrice = booksWithDetails.reduce((sum, book) => {
          return sum + (book.discountPrice || book.price);
        }, 0);
        const totalVideos = booksWithDetails.reduce((sum, book) => {
          return sum + (book.total_videos || 0);
        }, 0);

        otherData.books = books;
        otherData.original_total_price = originalTotalPrice;
        otherData.total_videos = totalVideos;
        
        const packPrice = otherData.discountPrice || otherData.price || pack.price;
        otherData.savings = Math.max(0, originalTotalPrice - packPrice);
      }

      // Handle image update if provided
      if (cover_image) {
        otherData.cover_image = cover_image;
      }

      // Recalculate savings if price changed
      if (otherData.price || otherData.discountPrice) {
        const currentPrice = otherData.discountPrice || otherData.price || pack.price;
        const originalPrice = otherData.original_total_price || pack.original_total_price;
        otherData.savings = Math.max(0, originalPrice - currentPrice);
      }

      const updatedPack = await Pack.findByIdAndUpdate(
        packId,
        { $set: otherData },
        { new: true, runValidators: true }
      ).populate('books', 'title author cover_image price discountPrice total_videos');

      return updatedPack;
    } catch (error) {
      throw new Error(`Error updating pack: ${error.message}`);
    }
  }

  /**
   * Delete pack
   */
  async deletePack(packId) {
    try {
      const pack = await Pack.findById(packId);
      if (!pack) {
        throw new Error('Pack not found');
      }

      await Pack.findByIdAndDelete(packId);
      return { message: 'Pack deleted successfully' };
    } catch (error) {
      throw new Error(`Error deleting pack: ${error.message}`);
    }
  }

  /**
   * Get featured packs
   */
  async getFeaturedPacks() {
    try {
      const packs = await Pack.find({ featured: true, availability: true })
        .populate('books', 'title author cover_image price discountPrice total_videos')
        .sort({ createdAt: -1 })
        .limit(6);

      return packs;
    } catch (error) {
      throw new Error(`Error fetching featured packs: ${error.message}`);
    }
  }

  /**
   * Search packs
   */
  async searchPacks(searchTerm, options = {}) {
    try {
      const { limit = 10, page = 1 } = options;
      const skip = (page - 1) * limit;

      const query = {
        availability: true,
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } }
        ]
      };

      const [packs, total] = await Promise.all([
        Pack.find(query)
          .populate('books', 'title author cover_image price discountPrice total_videos')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit)),
        Pack.countDocuments(query)
      ]);

      return {
        packs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw new Error(`Error searching packs: ${error.message}`);
    }
  }
}

module.exports = new PackService();

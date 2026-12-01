import { Gallery } from '../models/model.gallery.js';
import { uploadImageBuffer, deleteCloudinaryImage } from '../utils/cloudinary.js';

/**
 * Get all gallery items strictly from MongoDB (public)
 */
export const getGalleryItems = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category && category.toLowerCase() !== 'all') {
      filter.category = category;
    }

    const items = await Gallery.find(filter).sort({ featured: -1, createdAt: -1 }).lean();
    return res.json({ success: true, data: items });
  } catch (error) {
    console.error('[getGalleryItems]', error);
    return res.status(500).json({ success: false, message: 'Error loading gallery', data: [] });
  }
};

/**
 * Add photo / video to Gallery with Cloudinary upload (Admin only)
 */
export const createGalleryItem = async (req, res) => {
  try {
    const { title, description, category, youtubeUrl, featured } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Gallery item title is required' });
    }

    let imageUrl = null;
    let cloudinaryPublicId = null;

    if (req.file) {
      const uploadRes = await uploadImageBuffer(
        req.file.buffer,
        'newlifecare/gallery',
        req.file.mimetype
      );
      imageUrl = uploadRes.url;
      cloudinaryPublicId = uploadRes.publicId;
    } else if (req.body.imageUrl) {
      imageUrl = req.body.imageUrl;
    }

    if (!imageUrl && !youtubeUrl) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either an image (file or URL) or a YouTube video link',
      });
    }

    const item = new Gallery({
      title,
      description: description || '',
      category: category || 'General',
      imageUrl,
      cloudinaryPublicId,
      youtubeUrl: youtubeUrl || null,
      featured: featured === 'true' || featured === true,
    });

    await item.save();

    return res.status(201).json({
      success: true,
      message: 'Gallery item added successfully',
      data: item,
    });
  } catch (error) {
    console.error('[createGalleryItem]', error);
    return res.status(500).json({ success: false, message: 'Error adding gallery item' });
  }
};

/**
 * Update gallery item (Admin only)
 */
export const updateGalleryItem = async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }

    const { title, description, category, youtubeUrl, featured } = req.body;

    if (title) item.title = title;
    if (description !== undefined) item.description = description;
    if (category) item.category = category;
    if (youtubeUrl !== undefined) item.youtubeUrl = youtubeUrl;
    if (featured !== undefined) item.featured = featured === 'true' || featured === true;

    if (req.file) {
      if (item.cloudinaryPublicId) {
        await deleteCloudinaryImage(item.cloudinaryPublicId);
      }
      const uploadRes = await uploadImageBuffer(
        req.file.buffer,
        'newlifecare/gallery',
        req.file.mimetype
      );
      item.imageUrl = uploadRes.url;
      item.cloudinaryPublicId = uploadRes.publicId;
    } else if (req.body.imageUrl) {
      item.imageUrl = req.body.imageUrl;
    }

    await item.save();

    return res.json({
      success: true,
      message: 'Gallery item updated successfully',
      data: item,
    });
  } catch (error) {
    console.error('[updateGalleryItem]', error);
    return res.status(500).json({ success: false, message: 'Error updating gallery item' });
  }
};

/**
 * Delete gallery item (Admin only)
 */
export const deleteGalleryItem = async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }

    if (item.cloudinaryPublicId) {
      await deleteCloudinaryImage(item.cloudinaryPublicId);
    }

    await Gallery.findByIdAndDelete(req.params.id);

    return res.json({ success: true, message: 'Gallery item deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error deleting gallery item' });
  }
};


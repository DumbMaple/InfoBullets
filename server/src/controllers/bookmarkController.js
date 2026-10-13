import Bookmark from '../models/Bookmark.js';
import { getDbStatus } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';

export const getBookmarks = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { isConnected } = getDbStatus();

    let bookmarks = [];

    if (isConnected) {
      bookmarks = await Bookmark.find({ userId }).sort({ createdAt: -1 });
    } else {
      bookmarks = mockStore.getUserBookmarks(userId);
    }

    res.json({
      success: true,
      count: bookmarks.length,
      data: bookmarks
    });
  } catch (error) {
    next(error);
  }
};

export const saveBookmark = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const {
      articleId,
      title,
      description = '',
      sourceName = 'InfoBullets Wire',
      sourceIcon = null,
      url,
      imageUrl = null,
      category = 'general',
      publishedAt = new Date()
    } = req.body;

    if (!articleId || !title || !url) {
      return res.status(400).json({
        success: false,
        message: 'articleId, title and url are required to save a bookmark'
      });
    }

    const { isConnected } = getDbStatus();
    let saved = null;

    if (isConnected) {
      // Upsert bookmark to avoid duplicate error
      saved = await Bookmark.findOneAndUpdate(
        { userId, articleId },
        {
          userId,
          articleId,
          title,
          description,
          sourceName,
          sourceIcon,
          url,
          imageUrl,
          category,
          publishedAt
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    } else {
      saved = mockStore.saveBookmark(userId, {
        articleId,
        title,
        description,
        sourceName,
        sourceIcon,
        url,
        imageUrl,
        category,
        publishedAt
      });
    }

    res.status(201).json({
      success: true,
      message: 'Article saved to bookmarks',
      data: saved
    });
  } catch (error) {
    next(error);
  }
};

export const removeBookmark = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { articleId } = req.params;

    const { isConnected } = getDbStatus();

    if (isConnected) {
      await Bookmark.findOneAndDelete({ userId, articleId });
    } else {
      mockStore.removeBookmark(userId, articleId);
    }

    res.json({
      success: true,
      message: 'Article removed from bookmarks',
      articleId
    });
  } catch (error) {
    next(error);
  }
};

export const checkBookmarkStatus = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { articleId } = req.params;
    const { isConnected } = getDbStatus();

    let isSaved = false;

    if (isConnected) {
      const existing = await Bookmark.findOne({ userId, articleId });
      isSaved = Boolean(existing);
    } else {
      isSaved = mockStore.isBookmarked(userId, articleId);
    }

    res.json({
      success: true,
      articleId,
      isSaved
    });
  } catch (error) {
    next(error);
  }
};

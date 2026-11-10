import { getNews, getArticleById, CATEGORIES } from '../services/newsService.js';
import { parseSearchIntent } from '../services/regionalSearchEngine.js';

export const getFeed = async (req, res, next) => {
  try {
    const { category = 'all', q = '', page = 1, limit = 16, refresh = false } = req.query;

    const data = await getNews({
      category: String(category),
      query: String(q),
      page: Number(page),
      limit: Number(limit),
      refresh: refresh === 'true' || refresh === true
    });

    if (q && data && data.meta) {
      data.meta.intent = parseSearchIntent(String(q));
    }

    res.json({
      success: true,
      data
    });
  } catch (err) {
    next(err);
  }
};

export const getArticle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const article = await getArticleById(id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found in recent dispatches cache. Please explore the live feed.'
      });
    }

    res.json({
      success: true,
      data: article
    });
  } catch (err) {
    next(err);
  }
};

export const getCategoriesList = (req, res) => {
  res.json({
    success: true,
    data: CATEGORIES
  });
};

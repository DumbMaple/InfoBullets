// In-memory mock store used when MongoDB Atlas is disconnected or in offline dev mode
class MockStore {
  constructor() {
    this.users = new Map();
    this.bookmarks = new Map(); // key: `${userId}:${articleId}`
  }

  // Users
  findUserByEmail(email) {
    const normalized = email.toLowerCase().trim();
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === normalized) {
        return user;
      }
    }
    return null;
  }

  findUserById(id) {
    return this.users.get(String(id)) || null;
  }

  createUser({ name, email, passwordHash, preferences }) {
    const id = 'user_' + Math.random().toString(36).substring(2, 10);
    const user = {
      _id: id,
      id,
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      preferences: preferences || {
        categories: ['all', 'ai', 'technology', 'science'],
        readingMode: 'comfortable'
      },
      createdAt: new Date().toISOString()
    };
    this.users.set(id, user);
    return user;
  }

  updateUserPreferences(id, preferences) {
    const user = this.users.get(String(id));
    if (!user) return null;
    user.preferences = { ...user.preferences, ...preferences };
    return user;
  }

  // Bookmarks
  getUserBookmarks(userId) {
    const list = [];
    const uidStr = String(userId);
    for (const [key, bm] of this.bookmarks.entries()) {
      if (key.startsWith(`${uidStr}:`)) {
        list.push(bm);
      }
    }
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  saveBookmark(userId, articleData) {
    const uidStr = String(userId);
    const key = `${uidStr}:${articleData.articleId}`;
    const bm = {
      _id: 'bm_' + Math.random().toString(36).substring(2, 10),
      userId: uidStr,
      ...articleData,
      createdAt: new Date().toISOString()
    };
    this.bookmarks.set(key, bm);
    return bm;
  }

  removeBookmark(userId, articleId) {
    const uidStr = String(userId);
    const key = `${uidStr}:${articleId}`;
    return this.bookmarks.delete(key);
  }

  isBookmarked(userId, articleId) {
    const uidStr = String(userId);
    return this.bookmarks.has(`${uidStr}:${articleId}`);
  }
}

export const mockStore = new MockStore();

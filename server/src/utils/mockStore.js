// In-memory mock store used when MongoDB Atlas is disconnected or in offline dev mode
class MockStore {
  constructor() {
    this.users = new Map();
    this.bookmarks = new Map(); // key: `${userId}:${articleId}`
    this.votes = new Map(); // key: `${userId}:${articleId}` -> direction (1 | -1)
    this.topicSubscriptions = new Map(); // key: `${userId}:${topicId}`
    this.notifications = new Map(); // key: notificationId
  }

  // --- Users ---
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
        categories: ['all', 'ai', 'technology', 'science', 'india'],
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

  deleteUser(id) {
    const uidStr = String(id);
    this.users.delete(uidStr);
    // Cleanup bookmarks, votes, and subscriptions
    for (const key of Array.from(this.bookmarks.keys())) {
      if (key.startsWith(`${uidStr}:`)) this.bookmarks.delete(key);
    }
    for (const key of Array.from(this.votes.keys())) {
      if (key.startsWith(`${uidStr}:`)) this.votes.delete(key);
    }
    for (const key of Array.from(this.subscriptions.keys())) {
      if (key.startsWith(`${uidStr}:`)) this.subscriptions.delete(key);
    }
    return true;
  }

  // --- Bookmarks ---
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

  // --- Article Votes ---
  castVote(userId, articleId, direction) {
    const uidStr = String(userId);
    const artStr = String(articleId);
    const key = `${uidStr}:${artStr}`;

    if (direction === 0) {
      this.votes.delete(key);
      return { action: 'cleared', direction: 0 };
    }

    const validDir = direction > 0 ? 1 : -1;
    this.votes.set(key, validDir);
    return { action: 'voted', direction: validDir };
  }

  getArticleVotes(articleId, currentUserId = null) {
    const artStr = String(articleId);
    const uidStr = currentUserId ? String(currentUserId) : null;
    let upvotes = 0;
    let downvotes = 0;
    let userVote = 0;

    for (const [key, dir] of this.votes.entries()) {
      const [uId, aId] = key.split(':');
      if (aId === artStr) {
        if (dir === 1) upvotes += 1;
        else if (dir === -1) downvotes += 1;

        if (uidStr && uId === uidStr) {
          userVote = dir;
        }
      }
    }

    return { upvotes, downvotes, userVote };
  }

  getVotesBatch(articleIds = [], currentUserId = null) {
    const result = {};
    const idSet = new Set(articleIds.map(String));
    const uidStr = currentUserId ? String(currentUserId) : null;

    idSet.forEach((id) => {
      result[id] = { upvotes: 0, downvotes: 0, userVote: 0 };
    });

    for (const [key, dir] of this.votes.entries()) {
      const [uId, aId] = key.split(':');
      if (idSet.has(aId)) {
        if (dir === 1) result[aId].upvotes += 1;
        else if (dir === -1) result[aId].downvotes += 1;

        if (uidStr && uId === uidStr) {
          result[aId].userVote = dir;
        }
      }
    }

    return result;
  }

  // --- Topic Subscriptions ---
  subscribeTopic(userId, { topicId, topicLabel, category }) {
    const uidStr = String(userId);
    const tId = String(topicId).toLowerCase().trim();
    const key = `${uidStr}:${tId}`;

    if (this.topicSubscriptions.has(key)) {
      return { isNew: false, subscription: this.topicSubscriptions.get(key) };
    }

    const sub = {
      _id: 'sub_' + Math.random().toString(36).substring(2, 10),
      userId: uidStr,
      topicId: tId,
      topicLabel: topicLabel || tId,
      category: category || 'general',
      createdAt: new Date().toISOString()
    };

    this.topicSubscriptions.set(key, sub);
    return { isNew: true, subscription: sub };
  }

  unsubscribeTopic(userId, topicId) {
    const uidStr = String(userId);
    const tId = String(topicId).toLowerCase().trim();
    const key = `${uidStr}:${tId}`;
    return this.topicSubscriptions.delete(key);
  }

  getUserSubscriptions(userId) {
    const uidStr = String(userId);
    const list = [];
    for (const [key, sub] of this.topicSubscriptions.entries()) {
      if (key.startsWith(`${uidStr}:`)) {
        list.push(sub);
      }
    }
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  getAllSubscribersForTopic(topicId) {
    const tId = String(topicId).toLowerCase().trim();
    const userIds = [];
    for (const [key, sub] of this.topicSubscriptions.entries()) {
      if (sub.topicId === tId) {
        userIds.push(sub.userId);
      }
    }
    return userIds;
  }

  // --- Notifications ---
  createNotification({ userId, title, message, articleId, topicId, url }) {
    const id = 'notif_' + Math.random().toString(36).substring(2, 12);
    const notif = {
      _id: id,
      userId: String(userId),
      title,
      message,
      articleId: articleId || null,
      topicId: String(topicId),
      url: url || null,
      read: false,
      createdAt: new Date().toISOString()
    };
    this.notifications.set(id, notif);
    return notif;
  }

  getUserNotifications(userId, limit = 30) {
    const uidStr = String(userId);
    const list = [];
    for (const notif of this.notifications.values()) {
      if (notif.userId === uidStr) {
        list.push(notif);
      }
    }
    return list
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  }

  markNotificationRead(userId, notificationId) {
    const uidStr = String(userId);
    const notif = this.notifications.get(String(notificationId));
    if (notif && notif.userId === uidStr) {
      notif.read = true;
      return true;
    }
    return false;
  }

  markAllNotificationsRead(userId) {
    const uidStr = String(userId);
    let count = 0;
    for (const notif of this.notifications.values()) {
      if (notif.userId === uidStr && !notif.read) {
        notif.read = true;
        count++;
      }
    }
    return count;
  }
}

export const mockStore = new MockStore();

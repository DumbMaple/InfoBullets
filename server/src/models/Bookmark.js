import mongoose from 'mongoose';

const BookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    articleId: {
      type: String,
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: null
    },
    sourceName: {
      type: String,
      required: true
    },
    sourceIcon: {
      type: String,
      default: null
    },
    url: {
      type: String,
      required: true
    },
    imageUrl: {
      type: String,
      default: null
    },
    category: {
      type: String,
      default: 'general'
    },
    publishedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Requirement #2: Corrected Compound Unique Index
BookmarkSchema.index({ userId: 1, articleId: 1 }, { unique: true });

const Bookmark = mongoose.models.Bookmark || mongoose.model('Bookmark', BookmarkSchema);

export default Bookmark;

import mongoose from 'mongoose';

const VoteSchema = new mongoose.Schema(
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
    direction: {
      type: Number,
      enum: [1, -1], // 1 for upvote, -1 for downvote
      required: true
    }
  },
  {
    timestamps: true
  }
);

// One active vote per user per article
VoteSchema.index({ userId: 1, articleId: 1 }, { unique: true });

const Vote = mongoose.models.Vote || mongoose.model('Vote', VoteSchema);

export default Vote;

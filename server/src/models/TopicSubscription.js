import mongoose from 'mongoose';

const TopicSubscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    topicId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true
    },
    topicLabel: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      default: 'general'
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate subscriptions for the same user and topic
TopicSubscriptionSchema.index({ userId: 1, topicId: 1 }, { unique: true });

const TopicSubscription = mongoose.models.TopicSubscription || mongoose.model('TopicSubscription', TopicSubscriptionSchema);

export default TopicSubscription;

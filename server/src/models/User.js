import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
      maxLength: [60, 'Name cannot exceed 60 characters']
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false // Excluded from general queries for security
    },
    preferences: {
      categories: {
        type: [String],
        default: ['all', 'ai', 'technology', 'science']
      },
      readingMode: {
        type: String,
        enum: ['comfortable', 'compact'],
        default: 'comfortable'
      }
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);

export default User;

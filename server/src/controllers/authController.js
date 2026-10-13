import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getDbStatus } from '../config/db.js';
import { mockStore } from '../utils/mockStore.js';

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'infobullets_dev_jwt_secret_key_change_in_production';
  return jwt.sign({ id: String(id) }, secret, { expiresIn: '7d' });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email and password'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long for account security'
      });
    }

    const { isConnected } = getDbStatus();
    const cleanEmail = email.toLowerCase().trim();

    // Check if user already exists
    if (isConnected) {
      const existingUser = await User.findOne({ email: cleanEmail });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists'
        });
      }
    } else {
      const existingMock = mockStore.findUserByEmail(cleanEmail);
      if (existingMock) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists'
        });
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    let newUser = null;

    if (isConnected) {
      const created = await User.create({
        name: name.trim(),
        email: cleanEmail,
        passwordHash
      });
      newUser = created.toObject();
      delete newUser.passwordHash;
    } else {
      newUser = mockStore.createUser({
        name: name.trim(),
        email: cleanEmail,
        passwordHash
      });
    }

    const token = generateToken(newUser._id || newUser.id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser._id || newUser.id,
        name: newUser.name,
        email: newUser.email,
        preferences: newUser.preferences
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password'
      });
    }

    const { isConnected } = getDbStatus();
    const cleanEmail = email.toLowerCase().trim();
    let user = null;

    if (isConnected) {
      user = await User.findOne({ email: cleanEmail }).select('+passwordHash');
    } else {
      user = mockStore.findUserByEmail(cleanEmail);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials'
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials'
      });
    }

    const token = generateToken(user._id || user.id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        preferences: user.preferences
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id || req.user.id,
      name: req.user.name,
      email: req.user.email,
      preferences: req.user.preferences
    }
  });
};

export const updatePreferences = async (req, res, next) => {
  try {
    const { categories, readingMode } = req.body;
    const { isConnected } = getDbStatus();
    const userId = req.user._id || req.user.id;

    let updatedUser = null;

    if (isConnected) {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          $set: {
            ...(categories && { 'preferences.categories': categories }),
            ...(readingMode && { 'preferences.readingMode': readingMode })
          }
        },
        { new: true, runValidators: true }
      ).select('-passwordHash');
    } else {
      updatedUser = mockStore.updateUserPreferences(userId, {
        ...(categories && { categories }),
        ...(readingMode && { readingMode })
      });
    }

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      preferences: updatedUser.preferences
    });
  } catch (error) {
    next(error);
  }
};

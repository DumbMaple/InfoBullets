import jwt from 'jsonwebtoken';
import { getDbStatus } from '../config/db.js';
import { getSupabaseAdmin } from '../config/supabase.js';
import { mockStore } from '../utils/mockStore.js';

export const protect = async (req, res, next) => {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided.'
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'infobullets_dev_jwt_secret_key_change_in_production';
    const decoded = jwt.verify(token, secret);

    const { isConnected } = getDbStatus();
    let user = null;

    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('id', decoded.id)
        .maybeSingle();

      if (profile) {
        user = {
          id: profile.id,
          _id: profile.id,
          name: profile.name,
          email: profile.email,
          preferences: profile.preferences
        };
      } else {
        // Fallback: check auth.users directly
        const { data: authUserData } = await supabaseAdmin.auth.admin.getUserById(decoded.id);
        if (authUserData?.user) {
          const authUser = authUserData.user;
          user = {
            id: authUser.id,
            _id: authUser.id,
            name: authUser.user_metadata?.name || authUser.email.split('@')[0],
            email: authUser.email,
            preferences: { categories: ['all'], readingMode: 'comfortable' }
          };
        }
      }
    } else {
      user = mockStore.findUserById(decoded.id);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.'
    });
  }
};

export const optionalAuth = async (req, res, next) => {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const secret = process.env.JWT_SECRET || 'infobullets_dev_jwt_secret_key_change_in_production';
    const decoded = jwt.verify(token, secret);
    const { isConnected } = getDbStatus();

    let user = null;
    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('id', decoded.id)
        .maybeSingle();

      if (profile) {
        user = {
          id: profile.id,
          _id: profile.id,
          name: profile.name,
          email: profile.email,
          preferences: profile.preferences
        };
      } else {
        const { data: authUserData } = await supabaseAdmin.auth.admin.getUserById(decoded.id);
        if (authUserData?.user) {
          const authUser = authUserData.user;
          user = {
            id: authUser.id,
            _id: authUser.id,
            name: authUser.user_metadata?.name || authUser.email.split('@')[0],
            email: authUser.email,
            preferences: { categories: ['all'], readingMode: 'comfortable' }
          };
        }
      }
    } else {
      user = mockStore.findUserById(decoded.id);
    }

    req.user = user || null;
  } catch {
    req.user = null;
  }

  next();
};

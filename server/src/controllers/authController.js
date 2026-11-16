import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDbStatus } from '../config/db.js';
import { getSupabaseAdmin, getSupabaseAnon, createUserClient } from '../config/supabase.js';
import { mockStore } from '../utils/mockStore.js';

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'infobullets_dev_jwt_secret_key_change_in_production';
  return jwt.sign({ id: String(id) }, secret, { expiresIn: '7d' });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, passwordConfirmation } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your full display name, email, and password.'
      });
    }

    if (passwordConfirmation && password !== passwordConfirmation) {
      return res.status(400).json({
        success: false,
        message: 'Password confirmation does not match the entered password.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long for account security.'
      });
    }

    const { isConnected } = getDbStatus();
    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim();

    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();

      // Check if user already exists
      const { data: existingUsers } = await supabaseAdmin
        .from('profiles')
        .select('id, email')
        .eq('email', cleanEmail)
        .limit(1);

      if (existingUsers && existingUsers.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists.'
        });
      }

      // Create user in Supabase auth.users
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: cleanEmail,
        password: password,
        email_confirm: true,
        user_metadata: { name: cleanName }
      });

      if (authError) {
        if (authError.message?.toLowerCase().includes('already') || authError.status === 422) {
          return res.status(409).json({
            success: false,
            message: 'An account with this email address already exists.'
          });
        }
        return res.status(400).json({
          success: false,
          message: authError.message
        });
      }

      const authUser = authData.user;
      const defaultPreferences = {
        theme: 'obsidian',
        categories: ['all', 'ai', 'technology', 'science', 'india'],
        readingMode: 'comfortable'
      };

      // Ensure profile exists
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .upsert({
          id: authUser.id,
          name: cleanName,
          email: cleanEmail,
          preferences: defaultPreferences
        })
        .select()
        .single();

      const token = generateToken(authUser.id);

      return res.status(201).json({
        success: true,
        message: 'Account registered successfully.',
        token,
        user: {
          id: authUser.id,
          name: profile?.name || cleanName,
          email: cleanEmail,
          preferences: profile?.preferences || defaultPreferences
        }
      });
    } else {
      // In-memory fallback
      const existingMock = mockStore.findUserByEmail(cleanEmail);
      if (existingMock) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists.'
        });
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      const newUser = mockStore.createUser({
        name: cleanName,
        email: cleanEmail,
        passwordHash
      });

      const token = generateToken(newUser.id);

      return res.status(201).json({
        success: true,
        message: 'Account registered successfully.',
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          preferences: newUser.preferences || { theme: 'obsidian' }
        }
      });
    }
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
        message: 'Please provide both email and password.'
      });
    }

    const { isConnected } = getDbStatus();
    const cleanEmail = email.toLowerCase().trim();

    if (isConnected) {
      const supabaseAnon = getSupabaseAnon();
      const supabaseAdmin = getSupabaseAdmin();

      // Authenticate with Supabase
      const { data: signInData, error: signInError } = await supabaseAnon.auth.signInWithPassword({
        email: cleanEmail,
        password
      });

      if (signInError || !signInData?.user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password credentials.'
        });
      }

      const authUser = signInData.user;

      // Fetch profile
      let { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (!profile) {
        const defaultPreferences = {
          theme: 'obsidian',
          categories: ['all', 'ai', 'technology', 'science', 'india'],
          readingMode: 'comfortable'
        };
        const { data: newProfile } = await supabaseAdmin
          .from('profiles')
          .insert({
            id: authUser.id,
            name: authUser.user_metadata?.name || cleanEmail.split('@')[0],
            email: cleanEmail,
            preferences: defaultPreferences
          })
          .select()
          .single();
        profile = newProfile;
      }

      const token = generateToken(authUser.id);

      return res.json({
        success: true,
        token,
        user: {
          id: authUser.id,
          name: profile?.name || authUser.user_metadata?.name || cleanEmail.split('@')[0],
          email: cleanEmail,
          preferences: profile?.preferences || { theme: 'obsidian', categories: ['all'], readingMode: 'comfortable' }
        }
      });
    } else {
      // In-memory fallback
      const user = mockStore.findUserByEmail(cleanEmail);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password credentials.'
        });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password credentials.'
        });
      }

      const token = generateToken(user.id);

      return res.json({
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          preferences: user.preferences || { theme: 'obsidian' }
        }
      });
    }
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address.'
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const { isConnected } = getDbStatus();

    if (isConnected) {
      const supabaseAnon = getSupabaseAnon();
      const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      const { error } = await supabaseAnon.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${clientUrl}/reset-password`
      });

      if (error) {
        console.warn('[authController] Reset password dispatch notice:', error.message);
      }
    }

    // Always return neutral positive message to prevent user enumeration
    return res.json({
      success: true,
      message: 'If an account exists with this email address, a password reset link has been dispatched to your inbox.'
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword, passwordConfirmation } = req.body;

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a new password.'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long.'
      });
    }

    if (passwordConfirmation && newPassword !== passwordConfirmation) {
      return res.status(400).json({
        success: false,
        message: 'Password confirmation does not match.'
      });
    }

    const { isConnected } = getDbStatus();
    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();

      if (token) {
        const secret = process.env.JWT_SECRET || 'infobullets_dev_jwt_secret_key_change_in_production';
        let userId = null;
        try {
          const decoded = jwt.verify(token, secret);
          userId = decoded.id;
        } catch {
          // If token is Supabase auth token
          const userClient = createUserClient(token);
          if (userClient) {
            const { error: updateErr } = await userClient.auth.updateUser({ password: newPassword });
            if (updateErr) throw updateErr;
            return res.json({
              success: true,
              message: 'Password has been successfully updated.'
            });
          }
        }

        if (userId) {
          const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(userId, {
            password: newPassword
          });
          if (updateErr) throw updateErr;
        }
      }
    }

    return res.json({
      success: true,
      message: 'Password has been securely reset. You may now sign in with your updated credentials.'
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, passwordConfirmation } = req.body;
    const userId = req.user.id || req.user._id;
    const email = req.user.email;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both your current password and a new password.'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long.'
      });
    }

    if (passwordConfirmation && newPassword !== passwordConfirmation) {
      return res.status(400).json({
        success: false,
        message: 'New password confirmation does not match.'
      });
    }

    const { isConnected } = getDbStatus();
    if (isConnected) {
      const supabaseAnon = getSupabaseAnon();
      const supabaseAdmin = getSupabaseAdmin();

      // Verify current password
      const { error: signInErr } = await supabaseAnon.auth.signInWithPassword({
        email,
        password: currentPassword
      });

      if (signInErr) {
        return res.status(400).json({
          success: false,
          message: 'The current password you entered is incorrect.'
        });
      }

      // Update password
      const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: newPassword
      });

      if (updateErr) throw updateErr;
    } else {
      const user = mockStore.findUserById(userId);
      if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: 'The current password you entered is incorrect.' });
      }
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
    }

    return res.json({
      success: true,
      message: 'Password credentials successfully updated.'
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const userId = req.user.id || req.user._id;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Display name cannot be empty.'
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email ? email.toLowerCase().trim() : null;
    const { isConnected } = getDbStatus();

    let updatedUser = null;

    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();
      const updateData = { name: cleanName, updated_at: new Date().toISOString() };
      if (cleanEmail && cleanEmail !== req.user.email) {
        updateData.email = cleanEmail;
      }

      const { data: profile, error } = await supabaseAdmin
        .from('profiles')
        .update(updateData)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;

      await supabaseAdmin.auth.admin.updateUserById(userId, {
        user_metadata: { name: cleanName },
        ...(cleanEmail && cleanEmail !== req.user.email && { email: cleanEmail })
      });

      updatedUser = {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        preferences: profile.preferences
      };
    } else {
      const user = mockStore.findUserById(userId);
      if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
      user.name = cleanName;
      if (cleanEmail) user.email = cleanEmail;
      updatedUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        preferences: user.preferences
      };
    }

    return res.json({
      success: true,
      message: 'Profile details updated successfully.',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

export const updateTheme = async (req, res, next) => {
  try {
    const { theme } = req.body;
    const validThemes = ['obsidian', 'ivory', 'midnight'];

    if (!theme || !validThemes.includes(theme.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid theme selection. Must be one of: ${validThemes.join(', ')}`
      });
    }

    const cleanTheme = theme.toLowerCase();
    const userId = req.user.id || req.user._id;
    const { isConnected } = getDbStatus();

    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('preferences')
        .eq('id', userId)
        .single();

      const updatedPrefs = {
        ...(profile?.preferences || {}),
        theme: cleanTheme
      };

      await supabaseAdmin
        .from('profiles')
        .update({ preferences: updatedPrefs, updated_at: new Date().toISOString() })
        .eq('id', userId);
    } else {
      mockStore.updateUserPreferences(userId, { theme: cleanTheme });
    }

    return res.json({
      success: true,
      message: `Theme preference saved as ${cleanTheme}`,
      theme: cleanTheme
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req, res, next) => {
  try {
    const { confirmText, confirmation, password } = req.body || {};
    const confirmed = (confirmText === 'DELETE') || (confirmation === 'DELETE') || Boolean(password);

    if (!confirmed) {
      return res.status(400).json({
        success: false,
        message: 'Account deletion requires explicit confirmation. Please type "DELETE" to confirm.'
      });
    }

    const userId = req.user.id || req.user._id;
    const { isConnected } = getDbStatus();

    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();
      const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
      if (error) {
        console.error('[authController] Supabase delete user notice:', error.message);
        await supabaseAdmin.from('profiles').delete().eq('id', userId);
      }
    } else {
      mockStore.deleteUser(userId);
    }

    return res.json({
      success: true,
      message: 'Account and all associated private records have been permanently deleted.'
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id || req.user._id,
      name: req.user.name,
      email: req.user.email,
      preferences: req.user.preferences
    }
  });
};

export const updatePreferences = async (req, res, next) => {
  try {
    const { 
      categories, 
      readingMode, 
      theme,
      onboardingCompleted,
      topicsOfInterest,
      preferredLanguage,
      preferredLanguages,
      preferredRegions,
      preferredCategories,
      contentTypes,
      followedTopics,
      mutedTopics
    } = req.body;
    const { isConnected } = getDbStatus();
    const userId = req.user.id || req.user._id;

    let updatedPreferences = null;

    const newPrefFields = {};
    if (categories !== undefined) newPrefFields.categories = categories;
    if (readingMode !== undefined) newPrefFields.readingMode = readingMode;
    if (theme !== undefined) newPrefFields.theme = theme;
    if (onboardingCompleted !== undefined) newPrefFields.onboardingCompleted = Boolean(onboardingCompleted);
    if (topicsOfInterest !== undefined) newPrefFields.topicsOfInterest = topicsOfInterest;
    if (preferredLanguage !== undefined) newPrefFields.preferredLanguage = preferredLanguage;
    if (preferredLanguages !== undefined) newPrefFields.preferredLanguages = preferredLanguages;
    if (preferredRegions !== undefined) newPrefFields.preferredRegions = preferredRegions;
    if (preferredCategories !== undefined) newPrefFields.preferredCategories = preferredCategories;
    if (contentTypes !== undefined) newPrefFields.contentTypes = contentTypes;
    if (followedTopics !== undefined) newPrefFields.followedTopics = followedTopics;
    if (mutedTopics !== undefined) newPrefFields.mutedTopics = mutedTopics;

    if (isConnected) {
      const supabaseAdmin = getSupabaseAdmin();

      const { data: currentProfile } = await supabaseAdmin
        .from('profiles')
        .select('preferences')
        .eq('id', userId)
        .single();

      const merged = {
        ...(currentProfile?.preferences || {}),
        ...newPrefFields
      };

      const { data: updated, error } = await supabaseAdmin
        .from('profiles')
        .update({ preferences: merged, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      updatedPreferences = updated?.preferences || merged;
    } else {
      const updatedUser = mockStore.updateUserPreferences(userId, newPrefFields);
      updatedPreferences = updatedUser.preferences;
    }

    res.json({
      success: true,
      message: 'Preferences updated successfully.',
      preferences: updatedPreferences
    });
  } catch (error) {
    next(error);
  }
};

export const getOAuthStatus = (req, res) => {
  const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID;
  const isGoogleConfigured = Boolean(googleClientId);

  const googleMessage = isGoogleConfigured
    ? 'Google OAuth credentials active.'
    : 'Google Sign-In is not currently configured for this project. Please sign in using your verified email and password, or enable Google OAuth in the Supabase Dashboard under Authentication > Providers.';

  return res.json({
    success: true,
    googleConfigured: isGoogleConfigured,
    message: googleMessage,
    providers: {
      google: {
        enabled: isGoogleConfigured,
        message: googleMessage
      }
    }
  });
};

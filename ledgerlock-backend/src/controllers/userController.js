const User = require('../models/User');

// GET /api/users/me/settings
exports.getMeSettings = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select(
      'name email role settings'
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const defaults = {
      emailNotifications: true,
      pushNotifications: true,
      evidenceUpload: true,
      evidenceVerified: true,
      evidenceShared: true,
      caseUpdates: true,
      timezone: 'utc',
      language: 'en',
    };

    res.status(200).json({
      success: true,
      data: {
        name: user.name,
        email: user.email,
        role: user.role,
        ...defaults,
        ...(user.settings || {}),
      },
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/me/settings
exports.updateMeSettings = async (req, res, next) => {
  try {
    const {
      name,
      email,
      timezone,
      language,
      emailNotifications,
      pushNotifications,
      evidenceUpload,
      evidenceVerified,
      evidenceShared,
      caseUpdates,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email;

    user.settings = {
      ...(user.settings || {}),
      emailNotifications: !!emailNotifications,
      pushNotifications: !!pushNotifications,
      evidenceUpload: !!evidenceUpload,
      evidenceVerified: !!evidenceVerified,
      evidenceShared: !!evidenceShared,
      caseUpdates: !!caseUpdates,
      timezone: timezone || user.settings?.timezone || 'utc',
      language: language || user.settings?.language || 'en',
    };

    await user.save();

    res.status(200).json({
      success: true,
      data: {
        name: user.name,
        email: user.email,
        role: user.role,
        ...user.settings.toObject?.(),
      },
    });
  } catch (err) {
    next(err);
  }
};

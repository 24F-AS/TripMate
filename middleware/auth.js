const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    const email =
      req.headers['x-user-email'] ||
      req.body.email ||
      req.body.createdBy ||
      req.query.email ||
      req.params.email;

    if (!email) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        data: null,
      });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { protect };

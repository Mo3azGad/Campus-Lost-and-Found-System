const authService = require('../services/authService');
const userRepository = require('../repositories/userRepository');

function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      const error = new Error('Authentication token is required.');
      error.statusCode = 401;
      throw error;
    }

    const payload = authService.verifyToken(token);
    const user = userRepository.findUserById(payload.sub);
    if (!user) {
      const error = new Error('User account no longer exists.');
      error.statusCode = 401;
      throw error;
    }

    req.user = authService.sanitizeUser(user);
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { requireAuth };

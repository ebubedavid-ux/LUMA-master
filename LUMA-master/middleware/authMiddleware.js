const jwt = require('jsonwebtoken');

if (!process.env.JWT_SECRET) {
  throw new Error('Missing JWT_SECRET in environment variables');
}

const SECRET = process.env.JWT_SECRET;

const authMiddleware = (req, res, next) => {
  // Extract token
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      message: 'No token provided',
      code: 'MISSING_TOKEN'
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, SECRET);

    // Check if user is trying to access admin routes without admin privileges
    if (req.path.startsWith('/admin') && !decoded.isAdmin) {
      return res.status(403).json({
        message: 'Admin access required',
        code: 'ADMIN_ACCESS_REQUIRED'
      });
    }

    // Attach user to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      isAdmin: decoded.isAdmin || false,
      role: decoded.role || 'user'
    };

    next();
  } catch (err) {
    console.error('Token verification error:', err);
    
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        message: 'Token expired. Please login again.',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    return res.status(401).json({ 
      message: 'Invalid token',
      code: 'INVALID_TOKEN'
    });
  }
};

module.exports = authMiddleware;
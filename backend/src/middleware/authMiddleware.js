const jwt = require('jsonwebtoken');
const UserRepository = require('../repositories/UserRepository');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'trums_fallback_jwt_secret_key_2026');

    // Retrieve user and assign to req.user
    const user = await UserRepository.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists or session is invalid' });
    }

    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      assignedRoomId: user.assignedRoomId ? user.assignedRoomId._id || user.assignedRoomId : null
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin role required.' });
  }
};

const isTenant = (req, res, next) => {
  if (req.user && req.user.role === 'tenant') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Tenant role required.' });
  }
};

// Strict Data Isolation Middleware: Ensures tenants can only access data for their assigned room.
const restrictToOwnRoom = (req, res, next) => {
  const user = req.user;

  let targetRoomId = req.params.roomId || req.query.roomId || req.body.roomId;

  if (!targetRoomId) {
    return res.status(400).json({ message: 'Room ID parameter is required' });
  }

  // Normalize ID format (convert to string if it's an object/ObjectID)
  targetRoomId = targetRoomId.toString();
  console.log(targetRoomId)
  if (user.role === 'admin') {
    return next(); // Admins can access all rooms
  }
  console.log(user.role)
  if (user.role === 'tenant') {
    if (!user.assignedRoomId || user.assignedRoomId.toString() !== targetRoomId) {
      return res.status(403).json({ message: 'Forbidden. You do not have permission to access this room\'s data.' });
    }
    return next();
  }

  return res.status(403).json({ message: 'Forbidden' });
};

module.exports = {
  verifyToken,
  isAdmin,
  isTenant,
  restrictToOwnRoom
};

const UserRepository = require('../repositories/UserRepository');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class UserService {
  async authenticateUser(email, password) {
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    const user = await UserRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'trums_fallback_jwt_secret_key_2026',
      { expiresIn: '7d' }
    );

    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        assignedRoomId: user.assignedRoomId,
        profileImageUrl: user.profileImageUrl
      }
    };
  }

  async registerUser(userData) {
    const { name, email, password, phone, role, assignedRoomId, profileImageUrl } = userData;

    if (!name || !email || !password) {
      throw new Error('Name, email, and password are required');
    }

    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    return await UserRepository.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role || 'tenant',
      assignedRoomId: assignedRoomId || null,
      profileImageUrl: profileImageUrl || null
    });
  }

  async getUserById(id) {
    const user = await UserRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async getAllTenants() {
    return await UserRepository.findAllTenants();
  }

  async updateTenant(id, updateData) {
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    return await UserRepository.update(id, updateData);
  }

  async deleteTenant(id) {
    return await UserRepository.delete(id);
  }

  async findByRoomId(roomId) {
    return await UserRepository.findByRoomId(roomId);
  }

  async seedAdmin() {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@trums.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123';
    
    const existingAdmin = await UserRepository.findByEmail(adminEmail);
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await UserRepository.create({
        name: 'Property Landlord',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        phone: '123-456-7890'
      });
      console.log(`Default admin seeded successfully: ${adminEmail}`);
    }
  }
}

module.exports = new UserService();

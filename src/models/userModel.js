const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const USERS_FILE = path.join(__dirname, '../data/users.json');

class UserModel {
  constructor() {
    this.initializeFile();
  }

  async initializeFile() {
    try {
      await fs.access(USERS_FILE);
    } catch {
      await fs.writeFile(USERS_FILE, JSON.stringify([], null, 2));
    }
  }

  async readUsers() {
    try {
      const data = await fs.readFile(USERS_FILE, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  async writeUsers(users) {
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
  }

  async findAll() {
    return await this.readUsers();
  }

  async findById(id) {
    const users = await this.readUsers();
    return users.find(user => user.id === id);
  }

  async findByEmail(email) {
    const users = await this.readUsers();
    return users.find(user => user.email === email);
  }

  async create(userData) {
    const users = await this.readUsers();
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const newUser = {
      id: uuidv4(),
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      budget: userData.budget || null,
      savingsTarget: userData.savingsTarget || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    users.push(newUser);
    await this.writeUsers(users);

    // Return user without password
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  async update(id, updateData) {
    const users = await this.readUsers();
    const index = users.findIndex(user => user.id === id);

    if (index === -1) {
      throw new Error('User not found');
    }

    // If password is being updated, hash it
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    users[index] = {
      ...users[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    await this.writeUsers(users);

    const { password, ...userWithoutPassword } = users[index];
    return userWithoutPassword;
  }

  async delete(id) {
    const users = await this.readUsers();
    const filteredUsers = users.filter(user => user.id !== id);

    if (users.length === filteredUsers.length) {
      throw new Error('User not found');
    }

    await this.writeUsers(filteredUsers);
    return true;
  }

  async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = new UserModel();

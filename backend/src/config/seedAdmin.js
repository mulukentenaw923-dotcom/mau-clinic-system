import bcrypt from 'bcryptjs';
import { User } from '../models/userModel.js';

export async function seedInitialAdmin() {
  if (await User.exists({ role: 'super_admin' })) return;

  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (!password) {
    console.warn('No super admin exists. Set SUPER_ADMIN_PASSWORD to bootstrap the first admin account.');
    return;
  }
  if (password.length < 12 || password.length > 72 || password === 'admin123') {
    throw new Error('SUPER_ADMIN_PASSWORD must be a unique password between 12 and 72 characters.');
  }

  const name = process.env.SUPER_ADMIN_NAME?.trim() || 'MAU Clinic Administrator';
  const email = (process.env.SUPER_ADMIN_EMAIL || 'admin@gmail.com').trim().toLowerCase();
  const username = (process.env.SUPER_ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const existingUser = await User.findOne({ $or: [{ email }, { username }] }).select('role').lean();
  if (existingUser) {
    throw new Error('The configured bootstrap admin email or username already belongs to a different account.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ name, email, username, passwordHash, role: 'super_admin' });
  console.log(`Initial super-admin account created for ${email}.`);
}

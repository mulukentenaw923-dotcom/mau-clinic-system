import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import test from 'node:test';
import { seedInitialAdmin } from '../src/config/seedAdmin.js';
import { User } from '../src/models/userModel.js';

function stubUserMethod(testContext, method, implementation) {
  const original = Object.getOwnPropertyDescriptor(User, method);
  Object.defineProperty(User, method, { configurable: true, writable: true, value: implementation });
  testContext.after(() => {
    if (original) Object.defineProperty(User, method, original);
    else delete User[method];
  });
}

test('bootstrap admin uses configured identity and hashes a strong password', async (testContext) => {
  const envKeys = ['SUPER_ADMIN_NAME', 'SUPER_ADMIN_EMAIL', 'SUPER_ADMIN_USERNAME', 'SUPER_ADMIN_PASSWORD'];
  const originalEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  testContext.after(() => {
    for (const key of envKeys) {
      if (originalEnv[key] === undefined) delete process.env[key];
      else process.env[key] = originalEnv[key];
    }
  });

  const password = 'unique-bootstrap-password';
  process.env.SUPER_ADMIN_NAME = 'Clinic Administrator';
  process.env.SUPER_ADMIN_EMAIL = 'admin@gmail.com';
  process.env.SUPER_ADMIN_USERNAME = 'admin';
  process.env.SUPER_ADMIN_PASSWORD = password;

  let createdUser;
  stubUserMethod(testContext, 'exists', async () => null);
  stubUserMethod(testContext, 'findOne', () => ({ select: () => ({ lean: async () => null }) }));
  stubUserMethod(testContext, 'create', async (user) => {
    createdUser = user;
    return user;
  });

  await seedInitialAdmin();

  assert.equal(createdUser.email, 'admin@gmail.com');
  assert.equal(createdUser.username, 'admin');
  assert.equal(createdUser.role, 'super_admin');
  assert.notEqual(createdUser.passwordHash, password);
  assert.equal(await bcrypt.compare(password, createdUser.passwordHash), true);

  process.env.SUPER_ADMIN_PASSWORD = 'admin123';
  await assert.rejects(seedInitialAdmin(), /unique password/);
});

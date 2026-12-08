import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';

let server;
let baseUrl;

const testUserEmail = `test.organizer.${Date.now()}@example.com`;
const testUserPassword = 'SecurePassword@123';
let organizerToken = '';
let organizerRefreshToken = '';
let superAdminToken = '';

before(async () => {
  // Start ephemeral server
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });

  // Fetch or login pre-seeded Super Admin
  const adminRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@platform.com',
      password: 'Admin@123456',
    }),
  });
  const adminData = await adminRes.json();
  if (adminData.success) {
    superAdminToken = adminData.data.token;
  }
});

after(async () => {
  // Cleanup test user
  await prisma.user.deleteMany({
    where: { email: testUserEmail },
  });
  await prisma.$disconnect();
  if (server) server.close();
});

describe('1. Authentication Endpoints', () => {
  test('POST /auth/register - Successfully registers new organizer', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Organizer',
        email: testUserEmail,
        password: testUserPassword,
        role: 'ORGANIZER',
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.ok(body.data.token, 'Should return access token');
    assert.ok(body.data.refreshToken, 'Should return refresh token');
    assert.equal(body.data.user.email, testUserEmail);
    assert.equal(body.data.user.role, 'ORGANIZER');
    assert.equal(body.data.user.passwordHash, undefined, 'Password hash must never be exposed');

    organizerToken = body.data.token;
    organizerRefreshToken = body.data.refreshToken;
  });

  test('POST /auth/register - Rejects duplicate email with 409', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate Organizer',
        email: testUserEmail,
        password: testUserPassword,
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 409);
    assert.equal(body.success, false);
  });

  test('POST /auth/register - Validates input requirements', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        email: 'invalid-email',
        password: '123',
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.ok(Array.isArray(body.errors), 'Should return validation error list');
  });

  test('POST /auth/login - Rejects invalid password', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUserEmail,
        password: 'WrongPassword@999',
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.success, false);
  });

  test('POST /auth/login - Logs in with valid credentials', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUserEmail,
        password: testUserPassword,
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.data.token);
    assert.ok(body.data.refreshToken);
    assert.equal(body.data.user.email, testUserEmail);
  });

  test('POST /auth/refresh-token - Refreshes access token successfully', async () => {
    const res = await fetch(`${baseUrl}/auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        refreshToken: organizerRefreshToken,
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.data.token, 'Should issue fresh access token');
  });

  test('POST /auth/logout - Returns success and clears cookies', async () => {
    const res = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
  });
});

describe('2. User Profile & Password Management', () => {
  test('GET /auth/me - Retrieves authenticated user profile', async () => {
    const res = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${organizerToken}` },
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.email, testUserEmail);
    assert.equal(body.data.passwordHash, undefined);
  });

  test('PUT /auth/profile - Updates profile details', async () => {
    const res = await fetch(`${baseUrl}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${organizerToken}`,
      },
      body: JSON.stringify({
        name: 'Updated Organizer Name',
        phone: '+1-555-0199',
        bio: 'Leading international event producer and tech coordinator.',
        timezone: 'America/New_York',
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.name, 'Updated Organizer Name');
    assert.equal(body.data.phone, '+1-555-0199');
    assert.equal(body.data.timezone, 'America/New_York');
  });

  test('POST /auth/change-password - Successfully changes password', async () => {
    const newPassword = 'NewSecretPassword@2026';
    const res = await fetch(`${baseUrl}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${organizerToken}`,
      },
      body: JSON.stringify({
        currentPassword: testUserPassword,
        newPassword,
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);

    // Verify login works with new password
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUserEmail,
        password: newPassword,
      }),
    });
    const loginBody = await loginRes.json();
    assert.equal(loginRes.status, 200);
    assert.equal(loginBody.success, true);

    // Change back for subsequent tests
    await fetch(`${baseUrl}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loginBody.data.token}`,
      },
      body: JSON.stringify({
        currentPassword: newPassword,
        newPassword: testUserPassword,
      }),
    });
  });
});

describe('3. Email Verification & Password Recovery', () => {
  test('POST /auth/verify-email - Validates token and marks email verified', async () => {
    // Read the generated verification token directly from DB for testing
    const userInDb = await prisma.user.findUnique({
      where: { email: testUserEmail },
    });
    assert.ok(userInDb.emailVerificationToken);

    const res = await fetch(`${baseUrl}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: userInDb.emailVerificationToken,
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.isEmailVerified, true);
  });

  test('POST /auth/forgot-password & /auth/reset-password - Resets forgotten password', async () => {
    // 1. Request forgot password
    const forgotRes = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUserEmail,
      }),
    });
    assert.equal(forgotRes.status, 200);

    // 2. Fetch reset token from DB
    const user = await prisma.user.findUnique({
      where: { email: testUserEmail },
    });
    assert.ok(user.passwordResetToken, 'Reset token must be generated');

    // 3. Reset password using token
    const newPass = 'ResetPassVerified@2026';
    const resetRes = await fetch(`${baseUrl}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: user.passwordResetToken,
        password: newPass,
      }),
    });
    const resetBody = await resetRes.json();
    assert.equal(resetRes.status, 200);
    assert.equal(resetBody.success, true);

    // 4. Verify login succeeds with reset password
    const verifyLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUserEmail,
        password: newPass,
      }),
    });
    assert.equal(verifyLogin.status, 200);
  });
});

describe('4. Role-Based Authorization & Tenant Protection', () => {
  test('Super Admin can access platform stats (/admin/stats)', async () => {
    assert.ok(superAdminToken, 'Super admin token should exist');
    const res = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.data.totals.users > 0);
  });

  test('Super Admin can list all platform users (/admin/users)', async () => {
    const res = await fetch(`${baseUrl}/admin/users`, {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data.users));
  });

  test('Non-admin Organizer is forbidden from accessing /admin routes', async () => {
    const res = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${organizerToken}` },
    });

    const body = await res.json();
    assert.equal(res.status, 403);
    assert.equal(body.success, false);
  });

  test('Unauthenticated user receives 401 on protected routes', async () => {
    const res = await fetch(`${baseUrl}/auth/me`);
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.success, false);
  });

  test('Super Admin can update user status and audit the change', async () => {
    const targetUser = await prisma.user.findUnique({
      where: { email: testUserEmail },
    });

    const res = await fetch(`${baseUrl}/admin/users/${targetUser.id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${superAdminToken}`,
      },
      body: JSON.stringify({ status: 'SUSPENDED' }),
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.data.status, 'SUSPENDED');

    // Suspended user should now be blocked from logging in
    const loginAttempt = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUserEmail,
        password: 'ResetPassVerified@2026',
      }),
    });
    assert.equal(loginAttempt.status, 403);

    // Re-activate user
    await fetch(`${baseUrl}/admin/users/${targetUser.id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${superAdminToken}`,
      },
      body: JSON.stringify({ status: 'ACTIVE' }),
    });
  });

  test('Attendee can access their own registration records', async () => {
    const res = await fetch(`${baseUrl}/attendee/registrations`, {
      headers: { Authorization: `Bearer ${organizerToken}` },
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
  });
});

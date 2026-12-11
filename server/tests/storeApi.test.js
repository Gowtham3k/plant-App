const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_greenbuddy_store';

const app = require('../app');

test('GET /api/health returns healthy status', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.service, 'GreenBuddy Store API');
});

test('Protected e-commerce routes reject unauthenticated requests', async () => {
  const checks = [
    ['get', '/api/cart'],
    ['get', '/api/wishlist'],
    ['get', '/api/orders/my-orders'],
    ['post', '/api/orders'],
    ['get', '/api/admin/dashboard'],
    ['get', '/api/admin/orders'],
  ];

  for (const [method, url] of checks) {
    const res = await request(app)[method](url);
    assert.equal(res.status, 401, `Expected 401 for ${method.toUpperCase()} ${url}`);
  }
});

test('Customer registration validates email and password strength', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'A', email: 'bad', password: '123' });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
});

test('Invalid JWT token returns 401', async () => {
  const bad = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'customer' }, 'wrong');
  const res = await request(app).get('/api/cart').set('Authorization', `Bearer ${bad}`);
  assert.equal(res.status, 401);
});

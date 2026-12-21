import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';

describe('HRMS API Route, Validation & Auth Tests', () => {
  it('returns health check status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'hrms-api');
  });

  it('returns 404 for unknown API routes', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    assert.equal(res.status, 404);
    assert.match(res.body.message, /Route not found/);
  });

  it('validates login and register payloads on the server', async () => {
    const badLogin = await request(app).post('/api/auth/login').send({ email: 'not-an-email' });
    assert.equal(badLogin.status, 400);

    const badReg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'test@example.com', password: '123' });
    assert.equal(badReg.status, 400);
    assert.match(badReg.body.message, /at least 6 characters/);
  });

  it('rejects unauthenticated requests to protected modules', async () => {
    const endpoints = [
      ['get', '/api/employees'],
      ['get', '/api/departments'],
      ['post', '/api/attendance/checkin'],
      ['post', '/api/leaves'],
      ['get', '/api/payroll'],
      ['get', '/api/dashboard/stats'],
      ['get', '/api/notifications'],
    ];

    for (const [method, path] of endpoints) {
      const res = await request(app)[method](path);
      assert.equal(res.status, 401, `Expected 401 for ${method.toUpperCase()} ${path}`);
    }
  });

  it('rejects malformed or invalid JWT tokens', async () => {
    const badToken = jwt.sign({ id: '000000000000000000000001', role: 'Employee' }, 'wrong-secret');
    const res = await request(app)
      .get('/api/employees')
      .set('Authorization', `Bearer ${badToken}`);
    assert.equal(res.status, 401);
  });
});

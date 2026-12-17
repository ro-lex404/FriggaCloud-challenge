import 'dotenv/config';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Incident } from '../src/models/Incident.js';
import { Runbook } from '../src/models/Runbook.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const app = createApp();

describe('PulseOps API — Core & Validation Tests', () => {
  it('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'pulseops-api');
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.match(res.body.error, /Route not found/);
  });

  it('rejects unauthenticated access to protected routes with 401', async () => {
    const res = await request(app).get('/api/incidents');
    assert.equal(res.status, 401);
    assert.equal(res.body.error, 'Authentication required');
  });

  it('validates registration payload and returns 400 on invalid input', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: '123' });

    assert.equal(res.status, 400);
    assert.equal(res.body.error, 'Validation failed');
    assert.ok(Array.isArray(res.body.details));
    assert.ok(res.body.details.length >= 3);
  });
});

const testUri = process.env.MONGODB_TEST_URI;
const hasRealTestDb = Boolean(testUri && !testUri.includes('<username>'));

describe('PulseOps API — End-to-End DB Integration Tests', { skip: !hasRealTestDb }, () => {
  let token = '';
  let runbookId = '';
  let incidentId = '';

  before(async () => {
    await connectDB(testUri);
    await Promise.all([User.deleteMany({}), Incident.deleteMany({}), Runbook.deleteMany({})]);
  });

  after(async () => {
    await Promise.all([User.deleteMany({}), Incident.deleteMany({}), Runbook.deleteMany({})]);
    await mongoose.disconnect();
  });

  it('registers a user and returns a JWT token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test SRE',
      email: 'sre@test.dev',
      password: 'securePassword123',
    });

    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'sre@test.dev');
    token = res.body.token;
  });

  it('creates a runbook and lists it', async () => {
    const createRes = await request(app)
      .post('/api/runbooks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'High CPU Triage',
        service: 'auth-service',
        summary: 'Steps to identify runaway loops and throttle traffic.',
        steps: ['Check top processes', 'Capture flamegraph', 'Scale replicas'],
        tags: ['cpu', 'performance'],
      });

    assert.equal(createRes.status, 201);
    runbookId = createRes.body.runbook._id;

    const listRes = await request(app)
      .get('/api/runbooks?search=CPU')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.runbooks.length, 1);
  });

  it('creates an incident linked to the runbook, adds timeline entry, and resolves it', async () => {
    const createRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Auth service CPU at 99%',
        description: 'Token signing latency increased significantly across all pods.',
        service: 'auth-service',
        severity: 'SEV1',
        runbook: runbookId,
      });

    assert.equal(createRes.status, 201);
    incidentId = createRes.body.incident._id;
    assert.equal(createRes.body.incident.timeline.length, 1);

    const timelineRes = await request(app)
      .post(`/api/incidents/${incidentId}/timeline`)
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Scaled auth-service from 2 to 6 replicas', type: 'action' });

    assert.equal(timelineRes.status, 201);
    assert.equal(timelineRes.body.incident.timeline.length, 2);

    const resolveRes = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Resolved' });

    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.incident.status, 'Resolved');
    assert.ok(resolveRes.body.incident.resolvedAt);
  });

  it('returns accurate dashboard stats', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${token}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.summary.totalIncidents, 1);
    assert.equal(res.body.summary.resolvedIncidents, 1);
    assert.equal(res.body.summary.totalRunbooks, 1);
    assert.equal(res.body.bySeverity.SEV1, 1);
  });

  // 1. registering a duplicate email returns 409
  it('registering a duplicate email returns 409', async () => {
    // First registration
    const registerRes1 = await request(app).post('/api/auth/register').send({
      name: 'Duplicate User',
      email: 'duplicate@example.com',
      password: 'securePassword123',
    });
    assert.equal(registerRes1.status, 201);

    // Duplicate registration attempt
    const registerRes2 = await request(app).post('/api/auth/register').send({
      name: 'Duplicate User 2',
      email: 'duplicate@example.com',
      password: 'securePassword123',
    });
    assert.equal(registerRes2.status, 409);
    assert.match(registerRes2.body.error, /already exists/i);
  });

  // 2. GET /api/incidents/not-a-valid-id returns 400
  it('GET /api/incidents/not-a-valid-id returns 400', async () => {
    const res = await request(app)
      .get('/api/incidents/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 400);
  });

  // 3. deleting a runbook sets runbook to null on linked incidents
  it('deleting a runbook sets runbook to null on linked incidents', async () => {
    // Create a new runbook
    const createRunbookRes = await request(app)
      .post('/api/runbooks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test Runbook',
        service: 'auth-service',
        summary: 'Test summary',
        steps: ['step1'],
        tags: ['test'],
      });
    assert.equal(createRunbookRes.status, 201);
    const runbookId = createRunbookRes.body.runbook._id;

    // Create an incident linked to the runbook
    const createIncidentRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test Incident',
        description: 'Test description',
        service: 'auth-service',
        severity: 'SEV2',
        runbook: runbookId,
      });
    assert.equal(createIncidentRes.status, 201);
    const incidentId = createIncidentRes.body.incident._id;

    // Delete the runbook
    const deleteRunbookRes = await request(app)
      .delete(`/api/runbooks/${runbookId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(deleteRunbookRes.status, 200);

    // Fetch the incident and verify runbook is null
    const getIncidentRes = await request(app)
      .get(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(getIncidentRes.status, 200);
    const incident = getIncidentRes.body.incident;
    assert.ok(incident.runbook === null);
  });
});
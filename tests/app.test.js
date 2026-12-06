'use strict';

const request = require('supertest');
const { createApp } = require('../src/app');

describe('gradebook API', () => {
  let app;

  beforeEach(() => {
    app = createApp('test');
  });

  test('healthz returns up and version', async () => {
    const res = await request(app).get('/healthz');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'up', version: 'test' });
  });

  test('creates a grade', async () => {
    const res = await request(app)
      .post('/api/grades')
      .send({ student: 'Альбина', subject: 'Облачные технологии', score: 92 });
    expect(res.status).toBe(201);
    expect(res.body.id).toBe(1);
  });

  test('rejects grade without student', async () => {
    const res = await request(app).post('/api/grades').send({ subject: 'Math', score: 70 });
    expect(res.status).toBe(422);
  });

  test('rejects score out of range', async () => {
    const res = await request(app)
      .post('/api/grades')
      .send({ student: 'A', subject: 'Math', score: 140 });
    expect(res.status).toBe(422);
  });

  test('calculates student average', async () => {
    await request(app).post('/api/grades').send({ student: 'A', subject: 'Math', score: 80 });
    await request(app).post('/api/grades').send({ student: 'A', subject: 'DB', score: 95 });
    const res = await request(app).get('/api/students/A/average');
    expect(res.body).toEqual({ student: 'A', count: 2, average: 87.5 });
  });

  test('returns 404 for unknown student', async () => {
    const res = await request(app).get('/api/students/nobody/average');
    expect(res.status).toBe(404);
  });

  test('counts passed and failed grades', async () => {
    await request(app).post('/api/grades').send({ student: 'A', subject: 'Math', score: 49 });
    await request(app).post('/api/grades').send({ student: 'B', subject: 'Math', score: 50 });
    const res = await request(app).get('/api/stats');
    expect(res.body).toEqual({ total: 2, passed: 1, failed: 1 });
  });

  test('takes version from APP_VERSION env', async () => {
    process.env.APP_VERSION = 'abc123';
    const res = await request(createApp()).get('/healthz');
    delete process.env.APP_VERSION;
    expect(res.body.version).toBe('abc123');
  });

  test('rejects request without JSON body', async () => {
    const res = await request(app).post('/api/grades').set('Content-Type', 'text/plain').send('x');
    expect(res.status).toBe(422);
  });
});

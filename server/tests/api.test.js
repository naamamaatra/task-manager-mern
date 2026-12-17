process.env.JWT_SECRET = 'test_secret';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const user = { name: 'Asha', email: 'asha@example.com', password: 'secret123' };
let token;

describe('Auth', () => {
  test('rejects invalid registration', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('registers a user', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
    token = res.body.token;
  });

  test('blocks duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
  });

  test('logs in with correct credentials, rejects wrong ones', async () => {
    const ok = await request(app).post('/api/auth/login').send({ email: user.email, password: user.password });
    expect(ok.status).toBe(200);
    const bad = await request(app).post('/api/auth/login').send({ email: user.email, password: 'wrongpass' });
    expect(bad.status).toBe(401);
  });

  test('/me requires a token', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(user.email);
  });
});

describe('Tasks', () => {
  let taskId;
  const auth = () => ({ Authorization: `Bearer ${token}` });

  test('requires auth', async () => {
    expect((await request(app).get('/api/tasks')).status).toBe(401);
  });

  test('validates task creation', async () => {
    const res = await request(app).post('/api/tasks').set(auth()).send({ title: '', priority: 'urgent' });
    expect(res.status).toBe(400);
  });

  test('creates and lists tasks', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set(auth())
      .send({ title: 'Write README', priority: 'high' });
    expect(created.status).toBe(201);
    taskId = created.body.task._id;

    const list = await request(app).get('/api/tasks').set(auth());
    expect(list.body.tasks).toHaveLength(1);
  });

  test('filters by status and search', async () => {
    const none = await request(app).get('/api/tasks?status=done').set(auth());
    expect(none.body.tasks).toHaveLength(0);
    const found = await request(app).get('/api/tasks?search=readme').set(auth());
    expect(found.body.tasks).toHaveLength(1);
  });

  test('updates a task', async () => {
    const res = await request(app).put(`/api/tasks/${taskId}`).set(auth()).send({ status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body.task.status).toBe('done');
  });

  test('rejects malformed id', async () => {
    const res = await request(app).delete('/api/tasks/not-an-id').set(auth());
    expect(res.status).toBe(400);
  });

  test("cannot touch another user's task", async () => {
    const other = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ravi', email: 'ravi@example.com', password: 'secret123' });
    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set({ Authorization: `Bearer ${other.body.token}` });
    expect(res.status).toBe(404);
  });

  test('deletes a task', async () => {
    const res = await request(app).delete(`/api/tasks/${taskId}`).set(auth());
    expect(res.status).toBe(200);
    const list = await request(app).get('/api/tasks').set(auth());
    expect(list.body.tasks).toHaveLength(0);
  });
});

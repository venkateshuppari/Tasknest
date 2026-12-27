import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { app } from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';
let server, base;
before(async () => {
  await mongoose.connect(process.env.TEST_MONGO_URL || 'mongodb://127.0.0.1:27017/tasknest_test');
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;
});
after(async () => { server.close(); await mongoose.disconnect(); });

async function call(method, path, body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}
const user = (email, extra) => ({ name: 'Test', email, password: 'password123', ...extra });

test('auth, task workflow, validation and team isolation', async () => {
  const a = await call('POST', '/auth/register', user('a@x.com', { teamName: 'Alpha' }));
  assert.equal(a.status, 201);
  const token = a.data.token;
  assert.equal((await call('POST', '/auth/register', user('a@x.com', { teamName: 'Z' }))).status, 409);
  assert.equal((await call('POST', '/auth/login', { email: 'a@x.com', password: 'wrongpass' })).status, 401);
  assert.equal((await call('GET', '/tasks')).status, 401);
  assert.equal((await call('POST', '/tasks', { title: '' }, token)).status, 400);

  const made = await call('POST', '/tasks', { title: 'Write README' }, token);
  assert.equal(made.status, 201);
  const id = made.data._id;
  assert.equal((await call('PATCH', `/tasks/${id}`, { status: 'done' }, token)).data.status, 'done');
  assert.equal((await call('PATCH', `/tasks/${id}`, { status: 'later' }, token)).status, 400);

  const b = await call('POST', '/auth/register', user('b@x.com', { teamName: 'Beta' }));
  const otherTeam = await call('GET', '/team', null, b.data.token);
  assert.equal((await call('PATCH', `/tasks/${id}`, { assignee: otherTeam.data.members[0]._id }, token)).status, 400);
  assert.equal((await call('DELETE', `/tasks/${id}`, null, b.data.token)).status, 404);
  const { code } = (await call('GET', '/team', null, token)).data;
  await call('POST', '/auth/register', user('c@x.com', { code }));
  assert.equal((await call('GET', '/team', null, token)).data.members.length, 2);
  assert.equal((await call('DELETE', `/tasks/${id}`, null, token)).status, 204);
});

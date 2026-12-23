import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { loadConfig } from '../src/config.ts';
import { AuditLog, Lead, Session, User } from '../src/models/index.ts';

const ORIGIN = 'http://localhost:5173';
const config = loadConfig({
  NODE_ENV: 'test',
  // Har safar yangi nomli vaqtinchalik baza: mavjud ma'lumotlarga tegmaydi.
  MONGODB_URI: `${process.env.TEST_MONGODB_SERVER ?? 'mongodb://127.0.0.1:27017'}/test_${randomUUID()}`,
  WEB_ORIGINS: ORIGIN,
});
const account = { name: 'Aziza', phone: '90 123 45 67', password: 'uzun-parol-1' };
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  await mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
});
afterAll(async () => {
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
beforeEach(async () => {
  app = createApp(config);
  await Promise.all(Object.values(mongoose.models).map((m) => m.deleteMany({})));
});

async function signedIn(role: 'user' | 'admin' = 'user') {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send(account).expect(201);
  if (role === 'admin') await User.updateOne({}, { role });
  return agent;
}

describe('arizalar', () => {
  it('arizani normallashtirib saqlaydi', async () => {
    await request(app)
      .post('/api/leads')
      .send({ phone: '+998 90 123 45 67', plan: 'pro', attribution: { utmSource: 'ig' } })
      .expect(201);
    expect(await Lead.findOne().lean()).toMatchObject({
      phone: '998901234567', plan: 'pro', status: 'new', attribution: { utmSource: 'ig' },
    });
  });
  it('notoʻgʻri raqam, tarif va buzuq JSON uchun 400 beradi', async () => {
    const bad = await request(app).post('/api/leads').send({ phone: '121234567' }).expect(400);
    expect(bad.body.error.fields.phone).toContain('Operator');
    await request(app).post('/api/leads').send({ phone: '901234567', plan: 'x' }).expect(400);
    await request(app).post('/api/leads').type('json').send('{').expect(400);
    await request(app).post('/api/leads').expect(400);
    expect(await Lead.countDocuments()).toBe(0);
  });
  it('bot toʻldirgan arizani saqlamaydi', async () => {
    await request(app).post('/api/leads').send({ phone: '901234567', company: 'spam' }).expect(201);
    expect(await Lead.countDocuments()).toBe(0);
  });
  it('koʻp soʻrovni cheklaydi', async () => {
    for (let i = 0; i < 10; i++) await request(app).post('/api/leads').send({ phone: '901234567' }).expect(201);
    await request(app).post('/api/leads').send({ phone: '901234567' }).expect(429);
  });
});

describe('hisob', () => {
  it('roʻyxatdan oʻtadi, chiqadi va qayta kiradi', async () => {
    const agent = await signedIn();
    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.user).toEqual({ id: expect.any(String), name: 'Aziza', phone: '998901234567', role: 'user' });
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
    expect(await Session.countDocuments()).toBe(0);
    await agent.post('/api/auth/login').send(account).expect(200);
    await agent.get('/api/auth/me').expect(200);
  });
  it('parol va tokenni ochiq saqlamaydi, cookie httpOnly', async () => {
    const res = await request(app).post('/api/auth/register').send(account).expect(201);
    const cookie = res.headers['set-cookie']![0]!;
    expect(cookie).toMatch(/HttpOnly; SameSite=Lax/);
    const token = cookie.match(/sid=([^;]+)/)![1]!;
    const dump = JSON.stringify([
      await User.find().select('+passwordHash').lean(),
      await Session.find().lean(),
    ]);
    expect(dump).not.toContain(account.password);
    expect(dump).not.toContain(token);
  });
  it('oʻziga admin roli bera olmaydi', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...account, role: 'admin' }).expect(201);
    expect(res.body.user.role).toBe('user');
  });
  it('bir raqamni bir vaqtda ikki marta ham roʻyxatga olmaydi', async () => {
    const results = await Promise.all([1, 2].map(() => request(app).post('/api/auth/register').send(account)));
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await User.countDocuments()).toBe(1);
  });
  it('notoʻgʻri parol va yoʻq raqamga bir xil javob beradi', async () => {
    await signedIn();
    const wrong = await request(app).post('/api/auth/login').send({ ...account, password: 'xato' }).expect(401);
    const missing = await request(app).post('/api/auth/login').send({ ...account, phone: '911234567' }).expect(401);
    expect(wrong.body).toEqual(missing.body);
  });
  it('NoSQL inyeksiyani rad etadi', async () => {
    await signedIn();
    await request(app).post('/api/auth/login').send({ phone: { $ne: '' }, password: { $ne: '' } }).expect(400);
  });
  it('parol tanlab kirishni cheklaydi', async () => {
    for (let i = 0; i < 10; i++) await request(app).post('/api/auth/login').send({ phone: '901234567' }).expect(400);
    await request(app).post('/api/auth/login').send(account).expect(429);
    await request(app).post('/api/auth/login').send({ phone: '911234567', password: 'x' }).expect(401);
  });
  it('bloklangan yoki muddati oʻtgan sessiyani qabul qilmaydi', async () => {
    const agent = await signedIn();
    await User.updateOne({}, { status: 'blocked' });
    await agent.get('/api/auth/me').expect(401);
    await agent.post('/api/auth/login').send(account).expect(403);
    await User.updateOne({}, { status: 'active' });
    await agent.get('/api/auth/me').expect(200);
    await Session.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });
    await agent.get('/api/auth/me').expect(401);
  });
  it('begona saytdan kelgan soʻrovni rad etadi', async () => {
    const agent = await signedIn();
    await agent.post('/api/auth/logout').set('Origin', 'https://evil.example').expect(403);
    await agent.post('/api/auth/logout').set('Origin', ORIGIN).expect(204);
  });
});

describe('admin', () => {
  it('faqat adminga ochiq', async () => {
    await request(app).get('/api/admin/leads').expect(401);
    const agent = await signedIn();
    await agent.get('/api/admin/leads').expect(403);
    const lead = await Lead.create({ phone: '998901234567' });
    await agent.patch(`/api/admin/leads/${lead.id}`).send({ status: 'won' }).expect(403);
  });
  it('arizalarni sahifalab beradi', async () => {
    const agent = await signedIn('admin');
    await Lead.insertMany(Array.from({ length: 60 }, () => ({ phone: '998901234567' })));
    const first = await agent.get('/api/admin/leads').expect(200);
    const second = await agent.get('/api/admin/leads').query({ before: first.body.next }).expect(200);
    const ids = [...first.body.leads, ...second.body.leads].map((l: { id: string }) => l.id);
    expect(new Set(ids).size).toBe(60);
    expect(second.body.next).toBeNull();
  });
  it('holatni oʻzgartiradi va jurnalga yozadi', async () => {
    const agent = await signedIn('admin');
    const lead = await Lead.create({ phone: '998901234567' });
    const url = `/api/admin/leads/${lead.id}`;
    const res = await agent.patch(url).send({ status: 'contacted' }).expect(200);
    expect(res.body.lead.status).toBe('contacted');
    await agent.patch(url).send({ status: 'contacted' }).expect(200);
    expect(await AuditLog.find().lean()).toMatchObject([
      { action: 'lead.status', details: { from: 'new', to: 'contacted' } },
    ]);
    await agent.patch(url).send({ status: 'x' }).expect(400);
    await agent.patch('/api/admin/leads/' + 'a'.repeat(24)).send({ status: 'won' }).expect(404);
  });
});

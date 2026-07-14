const request = require('supertest');
const app = require('../app');

describe('Message API Tests', () => {
  let authToken;
  let aymaneToken;

  beforeAll(async () => {
    const responseSebastien = await request(app)
      .post('/login')
      .send({ email: 'Sebastien.Viardot@grenoble-inp.fr', password: '123456' });
    authToken = responseSebastien.body.token;

    const responseAymane = await request(app)
      .post('/login')
      .send({ email: 'aymane@grenoble-inp.fr', password: '123456' });
    aymaneToken = responseAymane.body.token;
  });

  test('Reject request if token is missing', async () => {
    const response = await request(app).get('/api/messages/1');
    expect(response.statusCode).toBe(403);
    expect(response.body).toHaveProperty('message', 'Token missing');
  });

  test('Reject request if token is invalid', async () => {
    const response = await request(app)
      .get('/api/messages/1')
      .set('x-access-token', 'invalid.token.value');
    expect(response.statusCode).toBe(403);
    expect(response.body).toHaveProperty('message', 'Token invalid');
  });

  test('Reject request if user is not member of the group', async () => {
    const response = await request(app)
      .get('/api/messages/1')
      .set('x-access-token', aymaneToken);
    expect(response.statusCode).toBe(404);
    expect(response.body).toHaveProperty('message', 'User is not a member of the group');
  });

  test('Get messages of a group (ordered by createdAt)', async () => {
    const response = await request(app)
      .get('/api/messages/1')
      .set('x-access-token', authToken);
    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('status', true);
    expect(response.body).toHaveProperty('messages');
    // Verify ordering
    const msgs = response.body.messages;
    for (let i = 1; i < msgs.length; i++) {
      expect(new Date(msgs[i].createdAt) >= new Date(msgs[i-1].createdAt)).toBe(true);
    }
  });

  test('Add message to a group', async () => {
    const response = await request(app)
      .post('/api/messages/1')
      .set('x-access-token', authToken)
      .send({ content: 'Test message content' });
    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty('status', true);
    expect(response.body).toHaveProperty('message', 'Message added successfully');
    expect(response.body).toHaveProperty('newMessage');
  });

  test('Reject empty message', async () => {
    const response = await request(app)
      .post('/api/messages/1')
      .set('x-access-token', authToken)
      .send({ content: '   ' });
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe('Message content cannot be empty');
  });

  test('Reject message that is too long', async () => {
    const response = await request(app)
      .post('/api/messages/1')
      .set('x-access-token', authToken)
      .send({ content: 'a'.repeat(1001) });
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe('Message too long (max 1000 characters)');
  });
});

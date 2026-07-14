const request = require('supertest');
const app = require('../app');

describe('Group API Tests', () => {
  let authToken;
  let createdGroupId;

  beforeAll(async () => {
    const response = await request(app)
      .post('/login')
      .send({ email: 'Sebastien.Viardot@grenoble-inp.fr', password: '123456' });
    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('token');
    authToken = response.body.token;
  });

  test('Create new group', async () => {
    const response = await request(app)
      .post('/api/mygroups')
      .set('x-access-token', authToken)
      .send({ name: 'Test Group' });
    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty('message', 'Group created successfully');
    expect(response.body.group).toHaveProperty('id');
    createdGroupId = response.body.group.id;
  });

  test('Reject group creation with empty name', async () => {
    const response = await request(app)
      .post('/api/mygroups')
      .set('x-access-token', authToken)
      .send({ name: '   ' });
    expect(response.statusCode).toBe(400);
  });

  test('Get my groups', async () => {
    const response = await request(app)
      .get('/api/mygroups')
      .set('x-access-token', authToken);
    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('status', true);
    expect(response.body.mygroups).toBeInstanceOf(Array);
  });

  test('Get group members', async () => {
    const response = await request(app)
      .get(`/api/mygroups/${createdGroupId}`)
      .set('x-access-token', authToken);
    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('status', true);
    expect(response.body).toHaveProperty('message', 'Group members retrieved successfully');
  });

  test('Get member groups', async () => {
    const response = await request(app)
      .get('/api/groupsmember')
      .set('x-access-token', authToken);
    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('status', true);
    expect(response.body.groups).toBeInstanceOf(Array);
  });

  test('Cannot add non-existent user to group', async () => {
    const response = await request(app)
      .put(`/api/mygroups/${createdGroupId}/99999`)
      .set('x-access-token', authToken);
    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe('User not found');
  });

  test('Cannot remove group owner from their own group', async () => {
    // Sebastien is owner — get their id
    const usersRes = await request(app)
      .get('/api/users')
      .set('x-access-token', authToken);
    const sebastien = usersRes.body.data.find(u => u.email === 'Sebastien.Viardot@grenoble-inp.fr');
    const response = await request(app)
      .delete(`/api/mygroups/${createdGroupId}/${sebastien.id}`)
      .set('x-access-token', authToken);
    expect(response.statusCode).toBe(400);
    expect(response.body.message).toBe('Cannot remove the group owner');
  });

  test('Reject request without token', async () => {
    const response = await request(app).get('/api/mygroups');
    expect(response.statusCode).toBe(403);
  });
});

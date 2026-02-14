const request = require('supertest');
const app = require('../src/app');

describe('FinEdge API Tests', () => {
  let authToken;
  let userId;
  let transactionId;

  // Test health endpoint
  describe('GET /health', () => {
    it('should return 200 and server status', async () => {
      const res = await request(app).get('/health');
      
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.message).toBe('FinEdge API is running');
    });
  });

  // Test user registration
  describe('POST /api/users/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/users/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123'
        });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.user).toHaveProperty('id');
      expect(res.body.data.user.email).toBe('test@example.com');
      
      userId = res.body.data.user.id;
    });

    it('should fail with invalid email', async () => {
      const res = await request(app)
        .post('/api/users/register')
        .send({
          name: 'Test User',
          email: 'invalid-email',
          password: 'password123'
        });
      
      expect(res.statusCode).toBe(400);
    });

    it('should fail with short password', async () => {
      const res = await request(app)
        .post('/api/users/register')
        .send({
          name: 'Test User',
          email: 'test2@example.com',
          password: '123'
        });
      
      expect(res.statusCode).toBe(400);
    });
  });

  // Test user login
  describe('POST /api/users/login', () => {
    it('should login successfully', async () => {
      const res = await request(app)
        .post('/api/users/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data).toHaveProperty('token');
      
      authToken = res.body.data.token;
    });

    it('should fail with wrong password', async () => {
      const res = await request(app)
        .post('/api/users/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });
      
      expect(res.statusCode).toBe(401);
    });
  });

  // Test transaction creation
  describe('POST /api/transactions', () => {
    it('should create a new income transaction', async () => {
      const res = await request(app)
        .post('/api/transactions')
        .send({
          userId: userId,
          type: 'income',
          category: 'salary',
          amount: 5000,
          description: 'Monthly salary',
          date: '2024-01-15'
        });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.transaction.type).toBe('income');
      expect(res.body.data.transaction.amount).toBe(5000);
      
      transactionId = res.body.data.transaction.id;
    });

    it('should create a new expense transaction with auto-categorization', async () => {
      const res = await request(app)
        .post('/api/transactions')
        .send({
          userId: userId,
          type: 'expense',
          amount: 50,
          description: 'Dinner at restaurant'
        });
      
      expect(res.statusCode).toBe(201);
      expect(res.body.data.transaction.type).toBe('expense');
      expect(res.body.data.transaction.category).toBe('food');
    });

    it('should fail without required fields', async () => {
      const res = await request(app)
        .post('/api/transactions')
        .send({
          userId: userId
        });
      
      expect(res.statusCode).toBe(400);
    });
  });

  // Test get all transactions
  describe('GET /api/transactions', () => {
    it('should get all transactions', async () => {
      const res = await request(app)
        .get('/api/transactions')
        .query({ userId: userId });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('success');
      expect(Array.isArray(res.body.data.transactions)).toBe(true);
      expect(res.body.data.transactions.length).toBeGreaterThan(0);
    });

    it('should filter transactions by type', async () => {
      const res = await request(app)
        .get('/api/transactions')
        .query({ userId: userId, type: 'income' });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.data.transactions.every(t => t.type === 'income')).toBe(true);
    });
  });

  // Test get single transaction
  describe('GET /api/transactions/:id', () => {
    it('should get a specific transaction', async () => {
      const res = await request(app)
        .get(`/api/transactions/${transactionId}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.data.transaction.id).toBe(transactionId);
    });

    it('should return 404 for non-existent transaction', async () => {
      const res = await request(app)
        .get('/api/transactions/invalid_id');
      
      expect(res.statusCode).toBe(404);
    });
  });

  // Test update transaction
  describe('PATCH /api/transactions/:id', () => {
    it('should update a transaction', async () => {
      const res = await request(app)
        .patch(`/api/transactions/${transactionId}`)
        .send({
          amount: 5500,
          description: 'Updated salary'
        });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.data.transaction.amount).toBe(5500);
      expect(res.body.data.transaction.description).toBe('Updated salary');
    });
  });

  // Test summary endpoint
  describe('GET /api/summary', () => {
    it('should get financial summary', async () => {
      const res = await request(app)
        .get('/api/summary')
        .query({ userId: userId });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.data.summary).toHaveProperty('totalIncome');
      expect(res.body.data.summary).toHaveProperty('totalExpenses');
      expect(res.body.data.summary).toHaveProperty('balance');
    });

    it('should use cache on second request', async () => {
      const res1 = await request(app)
        .get('/api/summary')
        .query({ userId: userId });
      
      const res2 = await request(app)
        .get('/api/summary')
        .query({ userId: userId });
      
      expect(res2.body.data.summary.fromCache).toBe(true);
    });
  });

  // Test monthly trends
  describe('GET /api/transactions/trends', () => {
    it('should get monthly trends', async () => {
      const res = await request(app)
        .get('/api/transactions/trends')
        .query({ userId: userId });
      
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data.trends)).toBe(true);
    });
  });

  // Test saving tips
  describe('GET /api/transactions/tips', () => {
    it('should get saving tips', async () => {
      const res = await request(app)
        .get('/api/transactions/tips')
        .query({ userId: userId });
      
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body.data.tips)).toBe(true);
    });
  });

  // Test delete transaction
  describe('DELETE /api/transactions/:id', () => {
    it('should delete a transaction', async () => {
      const res = await request(app)
        .delete(`/api/transactions/${transactionId}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe('Transaction deleted successfully');
    });
  });

  // Test 404 for undefined routes
  describe('GET /api/undefined', () => {
    it('should return 404 for undefined routes', async () => {
      const res = await request(app).get('/api/undefined');
      
      expect(res.statusCode).toBe(404);
    });
  });
});

const { 
  app, 
  getAuthToken, 
  createTestUser, 
  getAuthenticatedRequest, 
  expectErrorResponse,
  testData,
  mocks 
} = require('./setup');
const request = require('supertest');
const User = require('../models/User');

describe('Authentication API Tests', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user with valid data', async () => {
      const userData = testData.generateUser();
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.email).toBe(userData.email);
      expect(response.body.data.name).toBe(userData.name);
      expect(response.body.data.role).toBe('user');
      expect(response.body.data).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('token');
    });
    
    it('should not register user with duplicate email', async () => {
      const userData = testData.generateUser();
      await createTestUser({ email: userData.email });
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      expectErrorResponse(response, 400, 'Email already registered');
    });
    
    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({});
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
    
    it('should validate email format', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'invalid-email',
          password: 'password123'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'email',
            message: expect.stringContaining('valid email')
          })
        ])
      );
    });
    
    it('should validate password length', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: '123'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'password',
            message: expect.stringContaining('at least 6')
          })
        ])
      );
    });
    
    it('should register admin user with admin role', async () => {
      const userData = testData.generateUser({ role: 'admin' });
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      expect(response.status).toBe(201);
      expect(response.body.data.role).toBe('admin');
    });
  });
  
  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await createTestUser({
        email: 'test@example.com',
        password: 'password123'
      });
    });
    
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.email).toBe('test@example.com');
      expect(response.body).toHaveProperty('token');
    });
    
    it('should not login with invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'wrong@example.com',
          password: 'password123'
        });
      
      expectErrorResponse(response, 401, 'Invalid credentials');
    });
    
    it('should not login with invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });
      
      expectErrorResponse(response, 401, 'Invalid credentials');
    });
    
    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Please provide an email and password');
    });
    
    it('should handle case-insensitive email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'TEST@example.com', // uppercase
          password: 'password123'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
  
  describe('GET /api/auth/me', () => {
    it('should get current user profile with valid token', async () => {
      const token = await getAuthToken();
      
      const response = await getAuthenticatedRequest(token)
        .get('/api/auth/me');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data).toHaveProperty('email');
      expect(response.body.data).toHaveProperty('name');
      expect(response.body.data).not.toHaveProperty('password');
    });
    
    it('should not get profile without token', async () => {
      const response = await request(app)
        .get('/api/auth/me');
      
      expectErrorResponse(response, 401, 'Not authorized to access this route');
    });
    
    it('should not get profile with invalid token', async () => {
      const response = await getAuthenticatedRequest('invalid-token')
        .get('/api/auth/me');
      
      expectErrorResponse(response, 401, 'Not authorized to access this route');
    });
    
    it('should not get profile for non-existent user', async () => {
      // Create a valid token for a user that doesn't exist
      const { generateJWT } = require('../utils/generateToken');
      const fakeUserId = '507f1f77bcf86cd799439011'; // Valid ObjectId format
      const token = generateJWT(fakeUserId);
      
      const response = await getAuthenticatedRequest(token)
        .get('/api/auth/me');
      
      expect(response.status).toBe(401);
    });
  });
  
  describe('GET /api/auth/logout', () => {
    it('should logout user with valid token', async () => {
      const token = await getAuthToken();
      
      const response = await getAuthenticatedRequest(token)
        .get('/api/auth/logout');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
    
    it('should not logout without token', async () => {
      const response = await request(app)
        .get('/api/auth/logout');
      
      expectErrorResponse(response, 401, 'Not authorized to access this route');
    });
  });
  
  describe('Password encryption', () => {
    it('should hash password on user creation', async () => {
      const userData = testData.generateUser();
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      // Fetch user directly from database
      const user = await User.findById(response.body.data._id).select('+password');
      
      expect(user.password).not.toBe(userData.password);
      expect(user.password).toMatch(/^\$2[ayb]\$.{56}$/); // bcrypt hash pattern
    });
    
    it('should verify correct password', async () => {
      const userData = testData.generateUser();
      
      await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      const user = await User.findOne({ email: userData.email }).select('+password');
      const isMatch = await user.matchPassword(userData.password);
      
      expect(isMatch).toBe(true);
    });
    
    it('should not verify incorrect password', async () => {
      const userData = testData.generateUser();
      
      await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      const user = await User.findOne({ email: userData.email }).select('+password');
      const isMatch = await user.matchPassword('wrongpassword');
      
      expect(isMatch).toBe(false);
    });
  });
  
  describe('Token expiration', () => {
    it('should generate valid JWT token', async () => {
      const { generateJWT, verifyJWT } = require('../utils/generateToken');
      const userId = '507f1f77bcf86cd799439011';
      
      const token = generateJWT(userId);
      const decoded = verifyJWT(token);
      
      expect(decoded.id).toBe(userId);
      expect(decoded).toHaveProperty('iat');
      expect(decoded).toHaveProperty('exp');
    });
    
    it('should reject expired token', async () => {
      const jwt = require('jsonwebtoken');
      const userId = '507f1f77bcf86cd799439011';
      
      // Create token that expires immediately
      const token = jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: '1ms' }
      );
      
      // Wait for token to expire
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const response = await getAuthenticatedRequest(token)
        .get('/api/auth/me');
      
      expect(response.status).toBe(401);
    });
  });
});
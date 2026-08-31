const {
  app,
  getAuthToken,
  createTestUser,
  createTestJob,
  getAuthenticatedRequest,
  expectErrorResponse,
  testData,
  mocks
} = require('./setup');
const request = require('supertest');
const Job = require('../models/Job');
const User = require('../models/User');

describe('Jobs API Tests', () => {
  let adminToken;
  let userToken;
  let adminId;
  let userId;
  
  beforeEach(async () => {
    // Create admin user
    const admin = await createTestUser({ 
      email: 'admin@test.com',
      role: 'admin' 
    });
    adminToken = await getAuthToken({ 
      email: 'admin@test.com',
      role: 'admin' 
    });
    adminId = admin._id;
    
    // Create regular user
    const user = await createTestUser({ 
      email: 'user@test.com',
      role: 'user' 
    });
    userToken = await getAuthToken({ 
      email: 'user@test.com',
      role: 'user' 
    });
    userId = user._id;
  });
  
  describe('GET /api/jobs', () => {
    beforeEach(async () => {
      // Create test jobs
      await createTestJob({ title: 'Senior Developer' }, adminId);
      await createTestJob({ title: 'Frontend Developer' }, adminId);
      await createTestJob({ 
        title: 'Backend Developer',
        location: 'Remote',
        type: 'Remote'
      }, adminId);
    });
    
    it('should get all jobs without authentication', async () => {
      const response = await request(app)
        .get('/api/jobs');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBe(3);
    });
    
    it('should get jobs with pagination', async () => {
      const response = await request(app)
        .get('/api/jobs?page=1&limit=2');
      
      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(2);
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.pagination).toHaveProperty('totalPages');
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
    });
    
    it('should filter jobs by location', async () => {
      const response = await request(app)
        .get('/api/jobs?location=Remote');
      
      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].location).toBe('Remote');
    });
    
    it('should filter jobs by type', async () => {
      const response = await request(app)
        .get('/api/jobs?type=Remote');
      
      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].type).toBe('Remote');
    });
    
    it('should search jobs by title', async () => {
      const response = await request(app)
        .get('/api/jobs/search/Senior');
      
      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].title).toBe('Senior Developer');
    });
    
    it('should sort jobs by creation date', async () => {
      const response = await request(app)
        .get('/api/jobs?sort=-createdAt');
      
      expect(response.status).toBe(200);
      const jobs = response.body.data;
      
      // Check if jobs are sorted by date (newest first)
      for (let i = 0; i < jobs.length - 1; i++) {
        const currentDate = new Date(jobs[i].createdAt);
        const nextDate = new Date(jobs[i + 1].createdAt);
        expect(currentDate.getTime()).toBeGreaterThanOrEqual(nextDate.getTime());
      }
    });
    
    it('should select specific fields', async () => {
      const response = await request(app)
        .get('/api/jobs?select=title,company,location');
      
      expect(response.status).toBe(200);
      const job = response.body.data[0];
      
      expect(job).toHaveProperty('title');
      expect(job).toHaveProperty('company');
      expect(job).toHaveProperty('location');
      expect(job).not.toHaveProperty('description');
      expect(job).not.toHaveProperty('requirements');
    });
  });
  
  describe('GET /api/jobs/:id', () => {
    let jobId;
    
    beforeEach(async () => {
      const job = await createTestJob({}, adminId);
      jobId = job._id;
    });
    
    it('should get single job by ID', async () => {
      const response = await request(app)
        .get(`/api/jobs/${jobId}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(jobId.toString());
      expect(response.body.data).toHaveProperty('title');
      expect(response.body.data).toHaveProperty('company');
      expect(response.body.data).toHaveProperty('description');
    });
    
    it('should increment views when job is fetched', async () => {
      const jobBefore = await Job.findById(jobId);
      const initialViews = jobBefore.views;
      
      await request(app).get(`/api/jobs/${jobId}`);
      await request(app).get(`/api/jobs/${jobId}`);
      
      const jobAfter = await Job.findById(jobId);
      expect(jobAfter.views).toBe(initialViews + 2);
    });
    
    it('should return 404 for non-existent job', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/jobs/${fakeId}`);
      
      expectErrorResponse(response, 404, 'Job not found');
    });
    
    it('should return 400 for invalid job ID format', async () => {
      const response = await request(app)
        .get('/api/jobs/invalid-id');
      
      expect(response.status).toBe(400);
    });
  });
  
  describe('POST /api/jobs', () => {
    it('should create new job as admin', async () => {
      const jobData = testData.generateJob();
      
      const response = await getAuthenticatedRequest(adminToken)
        .post('/api/jobs')
        .send(jobData);
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(jobData.title);
      expect(response.body.data.company).toBe(jobData.company);
      expect(response.body.data.postedBy.toString()).toBe(adminId.toString());
    });
    
    it('should not create job without authentication', async () => {
      const jobData = testData.generateJob();
      
      const response = await request(app)
        .post('/api/jobs')
        .send(jobData);
      
      expectErrorResponse(response, 401, 'Not authorized to access this route');
    });
    
    it('should not create job as regular user', async () => {
      const jobData = testData.generateJob();
      
      const response = await getAuthenticatedRequest(userToken)
        .post('/api/jobs')
        .send(jobData);
      
      expectErrorResponse(response, 403, 'User role user is not authorized');
    });
    
    it('should validate required fields', async () => {
      const response = await getAuthenticatedRequest(adminToken)
        .post('/api/jobs')
        .send({
          title: 'Test Job'
          // Missing required fields
        });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
    
    it('should validate job type enum', async () => {
      const response = await getAuthenticatedRequest(adminToken)
        .post('/api/jobs')
        .send({
          ...testData.generateJob(),
          type: 'Invalid-Type'
        });
      
      expect(response.status).toBe(400);
    });
    
    it('should create job with salary range', async () => {
      const jobData = {
        ...testData.generateJob(),
        salary: {
          min: 60000,
          max: 90000,
          currency: 'USD'
        }
      };
      
      const response = await getAuthenticatedRequest(adminToken)
        .post('/api/jobs')
        .send(jobData);
      
      expect(response.status).toBe(201);
      expect(response.body.data.salary.min).toBe(60000);
      expect(response.body.data.salary.max).toBe(90000);
      expect(response.body.data.salary.currency).toBe('USD');
    });
    
    it('should create job with arrays', async () => {
      const jobData = {
        ...testData.generateJob(),
        requirements: ['JavaScript', 'React', 'Node.js'],
        skills: ['Frontend', 'Backend'],
        benefits: ['Health Insurance', 'Remote Work']
      };
      
      const response = await getAuthenticatedRequest(adminToken)
        .post('/api/jobs')
        .send(jobData);
      
      expect(response.status).toBe(201);
      expect(response.body.data.requirements).toHaveLength(3);
      expect(response.body.data.skills).toHaveLength(2);
      expect(response.body.data.benefits).toHaveLength(2);
    });
  });
  
  describe('PUT /api/jobs/:id', () => {
    let jobId;
    
    beforeEach(async () => {
      const job = await createTestJob({}, adminId);
      jobId = job._id;
    });
    
    it('should update job as admin', async () => {
      const updateData = {
        title: 'Updated Job Title',
        location: 'Updated Location'
      };
      
      const response = await getAuthenticatedRequest(adminToken)
        .put(`/api/jobs/${jobId}`)
        .send(updateData);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(updateData.title);
      expect(response.body.data.location).toBe(updateData.location);
    });
    
    it('should not update job as regular user', async () => {
      const updateData = { title: 'Updated Title' };
      
      const response = await getAuthenticatedRequest(userToken)
        .put(`/api/jobs/${jobId}`)
        .send(updateData);
      
      expectErrorResponse(response, 401, 'User not authorized');
    });
    
    it('should not update non-existent job', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await getAuthenticatedRequest(adminToken)
        .put(`/api/jobs/${fakeId}`)
        .send({ title: 'Updated' });
      
      expectErrorResponse(response, 404, 'Job not found');
    });
    
    it('should validate update data', async () => {
      const response = await getAuthenticatedRequest(adminToken)
        .put(`/api/jobs/${jobId}`)
        .send({
          salary: { min: 'invalid' } // should be number
        });
      
      expect(response.status).toBe(400);
    });
    
    it('should update job status', async () => {
      const response = await getAuthenticatedRequest(adminToken)
        .put(`/api/jobs/${jobId}`)
        .send({ status: 'closed' });
      
      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('closed');
    });
  });
  
  describe('DELETE /api/jobs/:id', () => {
    let jobId;
    
    beforeEach(async () => {
      const job = await createTestJob({}, adminId);
      jobId = job._id;
    });
    
    it('should delete job as admin', async () => {
      const response = await getAuthenticatedRequest(adminToken)
        .delete(`/api/jobs/${jobId}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      // Verify job is deleted
      const deletedJob = await Job.findById(jobId);
      expect(deletedJob).toBeNull();
    });
    
    it('should not delete job as regular user', async () => {
      const response = await getAuthenticatedRequest(userToken)
        .delete(`/api/jobs/${jobId}`);
      
      expectErrorResponse(response, 401, 'User not authorized');
    });
    
    it('should not delete non-existent job', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await getAuthenticatedRequest(adminToken)
        .delete(`/api/jobs/${fakeId}`);
      
      expectErrorResponse(response, 404, 'Job not found');
    });
    
    it('should delete job and associated applications', async () => {
      // Create application for the job
      const Application = require('../models/Application');
      await Application.create({
        job: jobId,
        user: userId,
        status: 'pending'
      });
      
      // Delete the job
      await getAuthenticatedRequest(adminToken)
        .delete(`/api/jobs/${jobId}`);
      
      // Verify application is also deleted
      const applications = await Application.find({ job: jobId });
      expect(applications).toHaveLength(0);
    });
  });
  
  describe('Job model validation', () => {
    it('should require title', async () => {
      const job = new Job({
        company: 'Test Company',
        location: 'Test Location',
        description: 'Test description'
      });
      
      await expect(job.save()).rejects.toThrow();
    });
    
    it('should require company', async () => {
      const job = new Job({
        title: 'Test Job',
        location: 'Test Location',
        description: 'Test description'
      });
      
      await expect(job.save()).rejects.toThrow();
    });
    
    it('should require description', async () => {
      const job = new Job({
        title: 'Test Job',
        company: 'Test Company',
        location: 'Test Location'
      });
      
      await expect(job.save()).rejects.toThrow();
    });
    
    it('should set default values', async () => {
      const jobData = {
        title: 'Test Job',
        company: 'Test Company',
        location: 'Test Location',
        description: 'Test description',
        postedBy: adminId
      };
      
      const job = await Job.create(jobData);
      
      expect(job.type).toBe('Full-time');
      expect(job.status).toBe('active');
      expect(job.views).toBe(0);
      expect(job.experienceLevel).toBe('Mid');
      expect(job.createdAt).toBeDefined();
      expect(job.updatedAt).toBeDefined();
    });
    
    it('should validate job type enum', async () => {
      const job = new Job({
        title: 'Test Job',
        company: 'Test Company',
        location: 'Test Location',
        description: 'Test description',
        type: 'Invalid-Type',
        postedBy: adminId
      });
      
      await expect(job.save()).rejects.toThrow();
    });
  });
  
  describe('Job text search', () => {
    beforeEach(async () => {
      await Job.create([
        {
          title: 'Senior React Developer',
          company: 'Tech Corp',
          location: 'San Francisco',
          description: 'Looking for experienced React developers',
          postedBy: adminId
        },
        {
          title: 'Node.js Backend Developer',
          company: 'Startup Inc',
          location: 'Remote',
          description: 'Node.js expert needed for backend development',
          postedBy: adminId
        },
        {
          title: 'Full Stack JavaScript Developer',
          company: 'Web Solutions',
          location: 'New York',
          description: 'JavaScript full stack position',
          postedBy: adminId
        }
      ]);
    });
    
    it('should search jobs by text', async () => {
      const response = await request(app)
        .get('/api/jobs/search/React');
      
      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].title).toBe('Senior React Developer');
    });
    
    it('should search jobs by multiple keywords', async () => {
      const response = await request(app)
        .get('/api/jobs/search/JavaScript Developer');
      
      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(3); // All jobs contain JavaScript or Developer
    });
    
    it('should return empty array for no matches', async () => {
      const response = await request(app)
        .get('/api/jobs/search/Python');
      
      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(0);
    });
  });
});
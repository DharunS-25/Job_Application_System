import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Spinner, Tabs, Tab } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import axios from '../utils/axiosConfig';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const AdminPanel = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    totalUsers: 0,
    totalApplications: 0
  });
  
  // Modals
  const [showJobModal, setShowJobModal] = useState(false);
  
  // Form states
  const [newJob, setNewJob] = useState({
    title: '',
    company: '',
    location: '',
    type: 'Full-time',
    description: '',
    requirements: [''],
    salary: { min: '', max: '', currency: 'USD' }
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchDashboardData();
    }
  }, [user, activeTab]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Create promises for each API call
      const jobsPromise = axios.get('/api/jobs?limit=10').catch(err => {
        console.warn('Jobs API error:', err.message);
        return { data: { success: true, data: [], count: 0 } };
      });
      
      const usersPromise = axios.get('/api/users').catch(err => {
        console.warn('Users API error:', err.message);
        return { data: { success: true, data: [], count: 0 } };
      });
      
      const applicationsPromise = axios.get('/api/applications/my-applications').catch(err => {
        console.warn('Applications API error:', err.message);
        return { data: { success: true, data: [], count: 0 } };
      });

      // Wait for all promises to settle
      const [jobsRes, usersRes, applicationsRes] = await Promise.allSettled([
        jobsPromise,
        usersPromise,
        applicationsPromise
      ]);

      // Process jobs response
      let jobsData = [];
      let jobsCount = 0;
      if (jobsRes.status === 'fulfilled' && jobsRes.value.data.success) {
        jobsData = jobsRes.value.data.data || [];
        jobsCount = jobsRes.value.data.count || jobsData.length;
      }

      // Process users response
      let usersData = [];
      let usersCount = 0;
      if (usersRes.status === 'fulfilled' && usersRes.value.data.success) {
        usersData = usersRes.value.data.data || [];
        usersCount = usersRes.value.data.count || usersData.length;
      }

      // Process applications response
      let applicationsData = [];
      let applicationsCount = 0;
      if (applicationsRes.status === 'fulfilled' && applicationsRes.value.data.success) {
        applicationsData = applicationsRes.value.data.data || [];
        applicationsCount = applicationsRes.value.data.count || applicationsData.length;
      }

      // Set data
      setJobs(jobsData);
      setUsers(usersData);
      setApplications(applicationsData);
      
      // Calculate stats
      const activeJobsCount = jobsData.filter(j => j.status === 'active').length;
      
      setStats({
        totalJobs: jobsCount,
        activeJobs: activeJobsCount,
        totalUsers: usersCount,
        totalApplications: applicationsCount
      });

      // Check if any API failed
      const failedAPIs = [];
      if (jobsRes.status === 'rejected') failedAPIs.push('Jobs');
      if (usersRes.status === 'rejected') failedAPIs.push('Users');
      if (applicationsRes.status === 'rejected') failedAPIs.push('Applications');

      if (failedAPIs.length > 0) {
        toast.warning(`Some data failed to load: ${failedAPIs.join(', ')}`);
      }
      
    } catch (error) {
      console.error('Unexpected error:', error);
      setError('An unexpected error occurred. Please try again.');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async () => {
    try {
      // Filter out empty requirements
      const filteredRequirements = newJob.requirements.filter(req => req.trim());
      
      const jobData = {
        ...newJob,
        requirements: filteredRequirements,
        salary: {
          min: parseInt(newJob.salary.min) || undefined,
          max: parseInt(newJob.salary.max) || undefined,
          currency: 'USD'
        }
      };
      
      await axios.post('/api/jobs', jobData);
      toast.success('Job created successfully');
      setShowJobModal(false);
      setNewJob({
        title: '',
        company: '',
        location: '',
        type: 'Full-time',
        description: '',
        requirements: [''],
        salary: { min: '', max: '', currency: 'USD' }
      });
      fetchDashboardData();
    } catch (error) {
      console.error('Job creation error:', error);
      toast.error(error.response?.data?.error || 'Failed to create job');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await axios.delete(`/api/jobs/${jobId}`);
        toast.success('Job deleted successfully');
        fetchDashboardData();
      } catch (error) {
        toast.error('Failed to delete job');
      }
    }
  };

  const handleUserStatus = async (userId, isActive) => {
    try {
      await axios.put(`/api/users/${userId}/status`, { isActive });
      toast.success(`User ${isActive ? 'activated' : 'deactivated'}`);
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleApplicationStatus = async (applicationId, status) => {
    try {
      await axios.put(`/api/applications/${applicationId}/status`, { status });
      toast.success(`Application ${status}`);
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to update application status');
    }
  };

  if (!user) {
    return (
      <Container className="py-5">
        <Alert variant="warning" className="text-center">
          <Alert.Heading>Please Login</Alert.Heading>
          <p>You need to login to access the admin panel.</p>
          <Button variant="outline-warning" onClick={() => navigate('/login')}>
            Go to Login
          </Button>
        </Alert>
      </Container>
    );
  }

  if (user.role !== 'admin') {
    return (
      <Container className="py-5">
        <Alert variant="danger" className="text-center">
          <Alert.Heading>
            <i className="bi bi-shield-exclamation me-2"></i>
            Access Denied
          </Alert.Heading>
          <p>You do not have permission to access the admin panel.</p>
          <Button variant="outline-danger" onClick={() => navigate('/')}>
            Back to Home
          </Button>
        </Alert>
      </Container>
    );
  }

  if (loading && activeTab === 'dashboard') {
    return <LoadingSpinner message="Loading dashboard..." fullScreen />;
  }

  return (
    <Container fluid className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">
          <i className="bi bi-speedometer2 me-2"></i>
          Admin Dashboard
        </h1>
        <div className="d-flex gap-2">
          <Button 
            variant="outline-secondary" 
            size="sm"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            Refresh
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="danger" className="mb-4">
          <Alert.Heading>Error Loading Data</Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}

      <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
        <Tab eventKey="dashboard" title="Dashboard">
          {/* Stats Cards */}
          <Row className="mb-4 g-4">
            <Col md={3}>
              <Card className="h-100 border-0 shadow-sm">
                <Card.Body className="text-center">
                  <div className="text-primary mb-3">
                    <i className="bi bi-briefcase fs-1"></i>
                  </div>
                  <Card.Title className="h2 mb-0">{stats.totalJobs}</Card.Title>
                  <Card.Text className="text-muted">Total Jobs</Card.Text>
                  <small className={stats.activeJobs > 0 ? "text-success" : "text-warning"}>
                    <i className="bi bi-check-circle me-1"></i>
                    {stats.activeJobs} Active
                  </small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="h-100 border-0 shadow-sm">
                <Card.Body className="text-center">
                  <div className="text-success mb-3">
                    <i className="bi bi-people fs-1"></i>
                  </div>
                  <Card.Title className="h2 mb-0">{stats.totalUsers}</Card.Title>
                  <Card.Text className="text-muted">Total Users</Card.Text>
                  <Button 
                    variant="outline-success" 
                    size="sm"
                    onClick={() => setActiveTab('users')}
                  >
                    View All
                  </Button>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="h-100 border-0 shadow-sm">
                <Card.Body className="text-center">
                  <div className="text-warning mb-3">
                    <i className="bi bi-file-text fs-1"></i>
                  </div>
                  <Card.Title className="h2 mb-0">{stats.totalApplications}</Card.Title>
                  <Card.Text className="text-muted">Applications</Card.Text>
                  <Button 
                    variant="outline-warning" 
                    size="sm"
                    onClick={() => setActiveTab('applications')}
                  >
                    View All
                  </Button>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="h-100 border-0 shadow-sm">
                <Card.Body className="text-center">
                  <div className="text-info mb-3">
                    <i className="bi bi-plus-circle fs-1"></i>
                  </div>
                  <Button 
                    variant="primary" 
                    size="lg"
                    onClick={() => setShowJobModal(true)}
                    className="w-100"
                  >
                    <i className="bi bi-plus-lg me-2"></i>
                    Add New Job
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Recent Jobs */}
          <Card className="shadow-sm mb-4">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-clock-history me-2"></i>
                Recent Jobs ({jobs.length})
              </h5>
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => setActiveTab('jobs')}
              >
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              {jobs.length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-inbox fs-1 text-muted mb-3"></i>
                  <p className="text-muted">No jobs found</p>
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={() => setShowJobModal(true)}
                  >
                    <i className="bi bi-plus me-1"></i>
                    Create First Job
                  </Button>
                </div>
              ) : (
                jobs.slice(0, 5).map(job => (
                  <div key={job._id} className="border-bottom py-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h6 className="mb-1">{job.title}</h6>
                        <small className="text-muted">
                          <i className="bi bi-building me-1"></i>
                          {job.company} • 
                          <i className="bi bi-geo-alt ms-2 me-1"></i>
                          {job.location}
                        </small>
                      </div>
                      <div>
                        <span className={`badge bg-${job.status === 'active' ? 'success' : 'secondary'} me-2`}>
                          {job.status}
                        </span>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDeleteJob(job._id)}
                          className="me-2"
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => window.open(`/jobs/${job._id}`, '_blank')}
                        >
                          <i className="bi bi-eye"></i>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </Card.Body>
          </Card>

          {/* Recent Users */}
          <Card className="shadow-sm">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-person me-2"></i>
                Recent Users ({users.length})
              </h5>
              <Button 
                variant="outline-success" 
                size="sm"
                onClick={() => setActiveTab('users')}
              >
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              {users.length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-people fs-1 text-muted mb-3"></i>
                  <p className="text-muted">No users found</p>
                </div>
              ) : (
                users.slice(0, 5).map(userItem => (
                  <div key={userItem._id} className="border-bottom py-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h6 className="mb-1">{userItem.name}</h6>
                        <small className="text-muted">
                          <i className="bi bi-envelope me-1"></i>
                          {userItem.email} • 
                          <span className={`badge bg-${userItem.role === 'admin' ? 'danger' : 'primary'} ms-2`}>
                            {userItem.role}
                          </span>
                        </small>
                      </div>
                      <div>
                        <Button 
                          variant={userItem.isActive ? "outline-success" : "outline-secondary"}
                          size="sm"
                          onClick={() => handleUserStatus(userItem._id, !userItem.isActive)}
                          className="me-2"
                        >
                          {userItem.isActive ? 'Active' : 'Inactive'}
                        </Button>
                        <small className="text-muted">
                          Joined: {new Date(userItem.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="jobs" title="Jobs">
          <Card className="shadow-sm">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-briefcase me-2"></i>
                Job Management ({jobs.length})
              </h5>
              <Button 
                variant="primary" 
                size="sm"
                onClick={() => setShowJobModal(true)}
              >
                <i className="bi bi-plus-lg me-1"></i>
                Add Job
              </Button>
            </Card.Header>
            <Card.Body>
              {jobs.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-briefcase fs-1 text-muted mb-3"></i>
                  <h5>No Jobs Found</h5>
                  <p className="text-muted">Create your first job posting</p>
                  <Button 
                    variant="primary" 
                    onClick={() => setShowJobModal(true)}
                  >
                    Create First Job
                  </Button>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Company</th>
                        <th>Location</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Applicants</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.map(job => (
                        <tr key={job._id}>
                          <td>{job.title}</td>
                          <td>{job.company}</td>
                          <td>{job.location}</td>
                          <td>
                            <span className={`badge bg-${job.type === 'Remote' ? 'dark' : 'primary'}`}>
                              {job.type}
                            </span>
                          </td>
                          <td>
                            <span className={`badge bg-${job.status === 'active' ? 'success' : 'secondary'}`}>
                              {job.status}
                            </span>
                          </td>
                          <td>{job.applicants?.length || 0}</td>
                          <td>
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleDeleteJob(job._id)}
                              className="me-2"
                            >
                              <i className="bi bi-trash"></i>
                            </Button>
                            <Button 
                              variant="outline-primary" 
                              size="sm"
                              onClick={() => window.open(`/jobs/${job._id}`, '_blank')}
                            >
                              <i className="bi bi-eye"></i>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="users" title="Users">
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">
                <i className="bi bi-people me-2"></i>
                User Management ({users.length})
              </h5>
            </Card.Header>
            <Card.Body>
              {users.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-people fs-1 text-muted mb-3"></i>
                  <h5>No Users Found</h5>
                  <p className="text-muted">No users registered yet</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(userItem => (
                        <tr key={userItem._id}>
                          <td>{userItem.name}</td>
                          <td>{userItem.email}</td>
                          <td>
                            <span className={`badge bg-${userItem.role === 'admin' ? 'danger' : 'primary'}`}>
                              {userItem.role}
                            </span>
                          </td>
                          <td>
                            <Button
                              variant={userItem.isActive ? "success" : "secondary"}
                              size="sm"
                              onClick={() => handleUserStatus(userItem._id, !userItem.isActive)}
                            >
                              {userItem.isActive ? 'Active' : 'Inactive'}
                            </Button>
                          </td>
                          <td>
                            {new Date(userItem.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="applications" title="Applications">
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">
                <i className="bi bi-file-text me-2"></i>
                Applications ({applications.length})
              </h5>
            </Card.Header>
            <Card.Body>
              {applications.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-file-text fs-1 text-muted mb-3"></i>
                  <h5>No Applications Found</h5>
                  <p className="text-muted">No job applications yet</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Job Title</th>
                        <th>Applicant</th>
                        <th>Applied Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map(app => (
                        <tr key={app._id}>
                          <td>{app.job?.title || 'Unknown Job'}</td>
                          <td>
                            <div>{app.user?.name || 'Unknown User'}</div>
                            <small className="text-muted">{app.user?.email}</small>
                          </td>
                          <td>
                            {new Date(app.appliedDate).toLocaleDateString()}
                          </td>
                          <td>
                            <span className={`badge bg-${
                              app.status === 'accepted' ? 'success' : 
                              app.status === 'rejected' ? 'danger' : 
                              app.status === 'reviewed' ? 'info' : 'warning'
                            }`}>
                              {app.status}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex gap-2">
                              <Button
                                variant="outline-success"
                                size="sm"
                                onClick={() => handleApplicationStatus(app._id, 'accepted')}
                                disabled={app.status === 'accepted'}
                              >
                                Accept
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleApplicationStatus(app._id, 'rejected')}
                                disabled={app.status === 'rejected'}
                              >
                                Reject
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      {/* Add Job Modal */}
      <Modal show={showJobModal} onHide={() => setShowJobModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-plus-circle me-2"></i>
            Add New Job
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Job Title *</Form.Label>
                  <Form.Control
                    type="text"
                    value={newJob.title}
                    onChange={(e) => setNewJob({...newJob, title: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Company *</Form.Label>
                  <Form.Control
                    type="text"
                    value={newJob.company}
                    onChange={(e) => setNewJob({...newJob, company: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Location *</Form.Label>
                  <Form.Control
                    type="text"
                    value={newJob.location}
                    onChange={(e) => setNewJob({...newJob, location: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Job Type</Form.Label>
                  <Form.Select
                    value={newJob.type}
                    onChange={(e) => setNewJob({...newJob, type: e.target.value})}
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                    <option value="Remote">Remote</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={newJob.description}
                onChange={(e) => setNewJob({...newJob, description: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Form.Label>Requirements</Form.Label>
                <Button variant="outline-primary" size="sm" onClick={() => setNewJob({
                  ...newJob,
                  requirements: [...newJob.requirements, '']
                })}>
                  <i className="bi bi-plus"></i> Add
                </Button>
              </div>
              {newJob.requirements.map((req, index) => (
                <div key={index} className="d-flex gap-2 mb-2">
                  <Form.Control
                    type="text"
                    value={req}
                    onChange={(e) => {
                      const newRequirements = [...newJob.requirements];
                      newRequirements[index] = e.target.value;
                      setNewJob({...newJob, requirements: newRequirements});
                    }}
                    placeholder={`Requirement ${index + 1}`}
                  />
                  {newJob.requirements.length > 1 && (
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => {
                        const newRequirements = [...newJob.requirements];
                        newRequirements.splice(index, 1);
                        setNewJob({...newJob, requirements: newRequirements});
                      }}
                    >
                      <i className="bi bi-trash"></i>
                    </Button>
                  )}
                </div>
              ))}
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Min Salary ($)</Form.Label>
                  <Form.Control
                    type="number"
                    value={newJob.salary.min}
                    onChange={(e) => setNewJob({
                      ...newJob, 
                      salary: {...newJob.salary, min: e.target.value}
                    })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Max Salary ($)</Form.Label>
                  <Form.Control
                    type="number"
                    value={newJob.salary.max}
                    onChange={(e) => setNewJob({
                      ...newJob, 
                      salary: {...newJob.salary, max: e.target.value}
                    })}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowJobModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreateJob}>
            Create Job
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminPanel;
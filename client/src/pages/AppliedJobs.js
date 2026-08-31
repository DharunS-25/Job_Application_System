import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert, Button, Spinner } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import axios from '../utils/axiosConfig';
import LoadingSpinner from '../components/LoadingSpinner';
import { Link, useNavigate } from 'react-router-dom';

const AppliedJobs = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    reviewed: 0,
    accepted: 0,
    rejected: 0
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    fetchApplications();
  }, [user, navigate]);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      setError('');
      setDebugInfo('');
      
      console.log('📱 Fetching applications for user:', user?.id);
      
      let applicationsData = [];
      let apiResponse = null;
      
      // Try multiple endpoints in order
      try {
        // Try primary endpoint
        console.log('🔄 Trying endpoint: /api/applications/my-applications');
        const response = await axios.get('/api/applications/my-applications');
        apiResponse = response.data;
        
        if (response.data.success) {
          applicationsData = response.data.data || [];
          console.log('✅ Primary endpoint successful, found:', applicationsData.length, 'applications');
        } else if (Array.isArray(response.data)) {
          // Sometimes API returns array directly
          applicationsData = response.data;
          console.log('⚠️ API returned array directly, found:', applicationsData.length, 'applications');
        } else {
          console.log('⚠️ Unexpected response structure:', response.data);
          applicationsData = [];
        }
      } catch (primaryError) {
        console.log('❌ Primary endpoint failed:', primaryError.message);
        
        try {
          // Try alternative endpoint
          console.log('🔄 Trying endpoint: /api/users/${user.id}/applications');
          const response = await axios.get(`/api/users/${user.id}/applications`);
          apiResponse = response.data;
          
          if (response.data.success) {
            applicationsData = response.data.data || [];
            console.log('✅ Alternative endpoint successful, found:', applicationsData.length, 'applications');
          } else if (Array.isArray(response.data)) {
            applicationsData = response.data;
          }
        } catch (altError) {
          console.log('❌ Alternative endpoint failed:', altError.message);
          
          // Fallback: Return empty array
          console.log('📭 No applications found, showing empty state');
          setApplications([]);
          setStats({ total: 0, pending: 0, reviewed: 0, accepted: 0, rejected: 0 });
          setIsLoading(false);
          return;
        }
      }
      
      // Debug: Log raw response
      console.log('📊 Raw API response:', apiResponse);
      setDebugInfo(JSON.stringify(apiResponse, null, 2));
      
      // If no applications, show empty state
      if (!applicationsData || applicationsData.length === 0) {
        console.log('📭 No applications found for user');
        setApplications([]);
        setStats({ total: 0, pending: 0, reviewed: 0, accepted: 0, rejected: 0 });
        setIsLoading(false);
        return;
      }
      
      // Process applications to ensure consistent structure
      const processedApps = applicationsData.map((app, index) => {
        // Extract job data from various possible structures
        let jobData = null;
        let jobId = null;
        
        if (app.job && typeof app.job === 'object') {
          jobData = app.job;
          jobId = app.job._id;
        } else if (app.jobId && typeof app.jobId === 'object') {
          jobData = app.jobId;
          jobId = app.jobId._id;
        } else if (app.job) {
          jobId = app.job; // Could be string ID
        } else if (app.jobId) {
          jobId = app.jobId; // Could be string ID
        }
        
        return {
          _id: app._id || `temp-${index}`,
          id: app._id || `temp-${index}`,
          job: jobData,
          jobId: jobId,
          status: app.status?.toLowerCase() || 'pending',
          appliedDate: app.appliedDate || app.createdAt || new Date().toISOString(),
          coverLetter: app.coverLetter || '',
          notes: app.notes || '',
          resume: app.resume || null,
          // Store raw data for debugging
          rawData: app
        };
      });
      
      console.log('✅ Processed applications:', processedApps.length);
      
      // Set applications state
      setApplications(processedApps);
      
      // Calculate statistics
      calculateStats(processedApps);
      
      // Load job details for applications with only job IDs
      await loadMissingJobDetails(processedApps);
      
    } catch (err) {
      console.error('❌ Applications fetch error:', err);
      
      // User-friendly error messages
      if (err.response?.status === 401) {
        setError('Your session has expired. Please log in again.');
        setTimeout(() => navigate('/login'), 2000);
      } else if (err.response?.status === 404) {
        setError('Applications feature is currently unavailable.');
      } else if (err.message === 'Network Error') {
        setError('Unable to connect to server. Please check your internet connection.');
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('Failed to load applications. Please try again later.');
      }
      
      // Set empty applications to prevent UI crash
      setApplications([]);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMissingJobDetails = async (apps) => {
    if (!apps || apps.length === 0) return;
    
    // Find applications with missing job details (only have job ID, not full job object)
    const appsWithMissingJobDetails = apps.filter(app => {
      return app.jobId && (!app.job || typeof app.job !== 'object' || !app.job.title);
    });
    
    if (appsWithMissingJobDetails.length === 0) {
      console.log('✅ All applications have job details');
      return;
    }
    
    console.log('🔄 Loading job details for', appsWithMissingJobDetails.length, 'applications');
    
    try {
      setIsLoadingJobs(true);
      
      // Extract unique job IDs
      const jobIds = [...new Set(
        appsWithMissingJobDetails
          .map(app => app.jobId)
          .filter(id => id && typeof id === 'string' && id.length > 0)
      )];
      
      if (jobIds.length === 0) {
        console.log('⚠️ No valid job IDs to fetch');
        return;
      }
      
      console.log('📋 Fetching job details for IDs:', jobIds);
      
      // Try batch endpoint first
      try {
        const response = await axios.post('/api/jobs/batch', { ids: jobIds });
        
        if (response.data.success && response.data.data) {
          console.log('✅ Batch job fetch successful');
          
          // Create job map
          const jobMap = {};
          response.data.data.forEach(job => {
            if (job && job._id) {
              jobMap[job._id] = job;
            }
          });
          
          // Update applications with fetched job data
          const updatedApps = apps.map(app => {
            if (app.jobId && jobMap[app.jobId]) {
              return {
                ...app,
                job: jobMap[app.jobId]
              };
            }
            return app;
          });
          
          setApplications(updatedApps);
          calculateStats(updatedApps);
          return;
        }
      } catch (batchError) {
        console.log('❌ Batch endpoint failed, trying individual fetches:', batchError.message);
      }
      
      // Fallback: Fetch jobs individually (limit to 5 to avoid too many requests)
      const jobsToFetch = jobIds.slice(0, 5);
      const jobPromises = jobsToFetch.map(id => 
        axios.get(`/api/jobs/${id}`).catch(err => {
          console.log(`Failed to fetch job ${id}:`, err.message);
          return null;
        })
      );
      
      const jobResponses = await Promise.allSettled(jobPromises);
      const jobMap = {};
      
      jobResponses.forEach((response, index) => {
        if (response.status === 'fulfilled' && response.value?.data?.success) {
          const jobId = jobsToFetch[index];
          jobMap[jobId] = response.value.data.data;
        }
      });
      
      // Update applications with fetched job data
      const updatedApps = apps.map(app => {
        if (app.jobId && jobMap[app.jobId]) {
          return {
            ...app,
            job: jobMap[app.jobId]
          };
        }
        return app;
      });
      
      setApplications(updatedApps);
      calculateStats(updatedApps);
      
    } catch (err) {
      console.error('❌ Error loading job details:', err);
      // Don't set error state here - we'll show partial data
    } finally {
      setIsLoadingJobs(false);
    }
  };

  const calculateStats = (apps) => {
    const newStats = {
      total: apps.length,
      pending: 0,
      reviewed: 0,
      accepted: 0,
      rejected: 0
    };

    apps.forEach(app => {
      const status = app.status?.toLowerCase() || 'pending';
      if (status === 'pending') newStats.pending++;
      else if (status === 'reviewed') newStats.reviewed++;
      else if (status === 'accepted') newStats.accepted++;
      else if (status === 'rejected') newStats.rejected++;
      else newStats.pending++; // Default to pending for unknown status
    });

    setStats(newStats);
  };

  const getStatusBadge = (status) => {
    const statusLower = status?.toLowerCase() || 'pending';
    
    const badgeConfig = {
      pending: { variant: 'warning', icon: 'bi-clock', text: 'Pending' },
      reviewed: { variant: 'info', icon: 'bi-eye', text: 'Under Review' },
      accepted: { variant: 'success', icon: 'bi-check-circle', text: 'Accepted' },
      rejected: { variant: 'danger', icon: 'bi-x-circle', text: 'Rejected' }
    };
    
    const config = badgeConfig[statusLower] || badgeConfig.pending;
    
    return (
      <Badge bg={config.variant} className="d-flex align-items-center gap-1 px-3 py-2">
        <i className={`bi ${config.icon}`}></i>
        {config.text}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Date not available';
      }
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (err) {
      return 'Invalid Date';
    }
  };

  const getJobInfo = (application) => {
    // If we have full job object
    if (application.job && typeof application.job === 'object' && application.job.title) {
      return {
        id: application.job._id || application.jobId || application._id,
        title: application.job.title || 'Position',
        company: application.job.company || 'Company',
        location: application.job.location || 'Location',
        type: application.job.type || 'Type',
        salary: application.job.salary || null,
        description: application.job.description || '',
        hasFullDetails: true,
        isLoading: false
      };
    }
    
    // If we only have job ID
    if (application.jobId && !application.job) {
      return {
        id: application.jobId,
        title: 'Loading job details...',
        company: 'Loading...',
        location: 'Loading...',
        type: 'Loading...',
        salary: null,
        hasFullDetails: false,
        isLoading: true
      };
    }
    
    // Fallback
    return {
      id: application._id,
      title: 'Position details unavailable',
      company: 'Company information',
      location: 'Location not specified',
      type: 'Type not specified',
      salary: null,
      hasFullDetails: false,
      isLoading: false
    };
  };

  const formatSalary = (salary) => {
    if (!salary) return 'Salary not disclosed';
    if (salary.min && salary.max) {
      return `${salary.currency || 'USD'} ${salary.min.toLocaleString()} - ${salary.max.toLocaleString()}`;
    }
    if (salary.min) {
      return `From ${salary.currency || 'USD'} ${salary.min.toLocaleString()}`;
    }
    if (salary.max) {
      return `Up to ${salary.currency || 'USD'} ${salary.max.toLocaleString()}`;
    }
    return 'Salary negotiable';
  };

  const handleViewJob = (jobId) => {
    if (jobId && jobId !== 'undefined') {
      navigate(`/jobs/${jobId}`);
    } else {
      alert('Job details are not available yet. Please try again later.');
    }
  };

  const handleRetryLoadJob = async (applicationId, jobId) => {
    if (!jobId) return;
    
    try {
      setIsLoadingJobs(true);
      const response = await axios.get(`/api/jobs/${jobId}`);
      
      if (response.data.success) {
        // Update the specific application with new job data
        setApplications(prev => prev.map(app => 
          app._id === applicationId 
            ? { ...app, job: response.data.data }
            : app
        ));
        
        // Recalculate stats
        calculateStats(applications.map(app => 
          app._id === applicationId 
            ? { ...app, job: response.data.data }
            : app
        ));
      }
    } catch (err) {
      console.error('Error loading job details:', err);
      alert('Failed to load job details. Please try again later.');
    } finally {
      setIsLoadingJobs(false);
    }
  };

  const handleRefresh = () => {
    fetchApplications();
  };

  if (!user) {
    return (
      <Container className="py-5">
        <Alert variant="warning" className="text-center">
          <Alert.Heading>
            <i className="bi bi-shield-exclamation me-2"></i>
            Authentication Required
          </Alert.Heading>
          <p>Please login to view your applications.</p>
          <div className="mt-3">
            <Button as={Link} to="/login" variant="outline-warning" className="me-2">
              Go to Login
            </Button>
            <Button as={Link} to="/jobs" variant="outline-primary">
              Browse Jobs
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }

  if (isLoading) {
    return <LoadingSpinner message="Loading your applications..." fullScreen />;
  }

  return (
    <Container className="py-5">
      <div className="mb-5">
        <h1 className="mb-3">
          <i className="bi bi-list-check me-2"></i>
          My Applications
        </h1>
        <p className="text-muted">
          Track the status of all your job applications in one place.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="danger" className="mb-4" dismissible onClose={() => setError('')}>
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle me-2"></i>
            Unable to Load Applications
          </Alert.Heading>
          <p>{error}</p>
          <div className="d-flex gap-2 mt-3">
            <Button 
              variant="outline-danger" 
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <i className="bi bi-arrow-clockwise me-1"></i>
              Try Again
            </Button>
            <Button 
              variant="outline-primary" 
              size="sm"
              as={Link}
              to="/jobs"
            >
              <i className="bi bi-search me-1"></i>
              Browse Jobs
            </Button>
          </div>
        </Alert>
      )}

      {/* Stats Cards */}
      {applications.length > 0 && (
        <Row className="mb-5 g-4">
          <Col xs={6} md={3}>
            <Card className="text-center h-100 border-0 shadow-sm">
              <Card.Body>
                <div className="text-primary mb-2">
                  <i className="bi bi-inboxes fs-1"></i>
                </div>
                <Card.Title className="h2 mb-0">{stats.total}</Card.Title>
                <Card.Text className="text-muted">Total Applications</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={3}>
            <Card className="text-center h-100 border-0 shadow-sm">
              <Card.Body>
                <div className="text-warning mb-2">
                  <i className="bi bi-clock fs-1"></i>
                </div>
                <Card.Title className="h2 mb-0">{stats.pending}</Card.Title>
                <Card.Text className="text-muted">Pending</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={3}>
            <Card className="text-center h-100 border-0 shadow-sm">
              <Card.Body>
                <div className="text-info mb-2">
                  <i className="bi bi-eye fs-1"></i>
                </div>
                <Card.Title className="h2 mb-0">{stats.reviewed}</Card.Title>
                <Card.Text className="text-muted">Under Review</Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={3}>
            <Card className="text-center h-100 border-0 shadow-sm">
              <Card.Body>
                <div className="text-success mb-2">
                  <i className="bi bi-check-circle fs-1"></i>
                </div>
                <Card.Title className="h2 mb-0">{stats.accepted}</Card.Title>
                <Card.Text className="text-muted">Accepted</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Applications Table */}
      <Card className="shadow-sm">
        <Card.Header className="bg-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="bi bi-clock-history me-2"></i>
            Application History
          </h5>
          <div className="d-flex gap-2">
            <Button 
              as={Link} 
              to="/jobs" 
              variant="outline-primary" 
              size="sm"
            >
              <i className="bi bi-search me-1"></i>
              Find Jobs
            </Button>
            <Button 
              variant="outline-secondary" 
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading || isLoadingJobs}
            >
              {isLoading || isLoadingJobs ? (
                <>
                  <Spinner animation="border" size="sm" className="me-1" />
                  Loading...
                </>
              ) : (
                <>
                  <i className="bi bi-arrow-clockwise me-1"></i>
                  Refresh
                </>
              )}
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          {applications.length === 0 && !error ? (
            <div className="text-center py-5">
              <div className="mb-4">
                <i className="bi bi-inbox fs-1 text-muted"></i>
              </div>
              <h4 className="mb-3">No Applications Yet</h4>
              <p className="text-muted mb-4">
                You haven't applied for any jobs yet. Start your job search today!
              </p>
              <div className="d-flex justify-content-center gap-3">
                <Button as={Link} to="/jobs" variant="primary" size="lg">
                  <i className="bi bi-search me-2"></i>
                  Browse Jobs
                </Button>
                <Button 
                  variant="outline-primary" 
                  size="lg"
                  onClick={handleRefresh}
                >
                  <i className="bi bi-arrow-clockwise me-2"></i>
                  Refresh
                </Button>
              </div>
            </div>
          ) : applications.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Position</th>
                    <th>Company</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => {
                    const jobInfo = getJobInfo(application);
                    
                    return (
                      <tr key={application._id}>
                        <td>
                          <div className="fw-bold">
                            {jobInfo.isLoading ? (
                              <span className="text-muted d-flex align-items-center">
                                <Spinner animation="border" size="sm" className="me-2" />
                                {jobInfo.title}
                              </span>
                            ) : !jobInfo.hasFullDetails ? (
                              <div className="d-flex align-items-center">
                                <span className="text-warning">
                                  <i className="bi bi-exclamation-triangle me-2"></i>
                                  {jobInfo.title}
                                </span>
                                <Button 
                                  variant="link" 
                                  size="sm" 
                                  className="p-0 ms-2"
                                  onClick={() => handleRetryLoadJob(application._id, jobInfo.id)}
                                  disabled={isLoadingJobs}
                                  title="Reload job details"
                                >
                                  <i className="bi bi-arrow-clockwise"></i>
                                </Button>
                              </div>
                            ) : (
                              <Link 
                                to={`/jobs/${jobInfo.id}`}
                                className="text-decoration-none"
                              >
                                {jobInfo.title}
                              </Link>
                            )}
                          </div>
                          <small className="text-muted">
                            {jobInfo.type}
                          </small>
                          {jobInfo.salary && (
                            <small className="text-success d-block">
                              <i className="bi bi-cash-coin me-1"></i>
                              {formatSalary(jobInfo.salary)}
                            </small>
                          )}
                        </td>
                        <td>
                          <div className="fw-medium">
                            {jobInfo.isLoading ? (
                              <span className="text-muted">Loading...</span>
                            ) : (
                              jobInfo.company
                            )}
                          </div>
                          <small className="text-muted">
                            {jobInfo.location}
                          </small>
                        </td>
                        <td>
                          <div>{formatDate(application.appliedDate)}</div>
                          <small className="text-muted">
                            {application.notes || 'No notes'}
                          </small>
                        </td>
                        <td>
                          {getStatusBadge(application.status)}
                        </td>
                        <td className="text-end">
                          {jobInfo.hasFullDetails ? (
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleViewJob(jobInfo.id)}
                            >
                              <i className="bi bi-eye me-1"></i>
                              View Job
                            </Button>
                          ) : (
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              onClick={() => handleRetryLoadJob(application._id, jobInfo.id)}
                              disabled={isLoadingJobs}
                            >
                              <i className="bi bi-arrow-clockwise me-1"></i>
                              Load Details
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </div>
          ) : null}
        </Card.Body>
        {applications.length > 0 && (
          <Card.Footer className="bg-white d-flex justify-content-between align-items-center">
            <div>
              <small className="text-muted">
                Showing {applications.length} application{applications.length !== 1 ? 's' : ''}
              </small>
              {isLoadingJobs && (
                <small className="text-info ms-3">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Loading job details...
                </small>
              )}
            </div>
            <small className="text-muted">
              Last updated: {new Date().toLocaleTimeString()}
            </small>
          </Card.Footer>
        )}
      </Card>

      {/* Tips Section */}
      {applications.length > 0 && (
        <Card className="mt-4 border-0 bg-light">
          <Card.Body>
            <h5 className="mb-3">
              <i className="bi bi-lightbulb me-2"></i>
              Application Tips
            </h5>
            <Row>
              <Col md={4}>
                <div className="mb-3">
                  <h6 className="text-primary">
                    <i className="bi bi-pen me-2"></i>
                    Customize Applications
                  </h6>
                  <p className="small text-muted mb-0">
                    Tailor your resume and cover letter for each specific job application.
                  </p>
                </div>
              </Col>
              <Col md={4}>
                <div className="mb-3">
                  <h6 className="text-primary">
                    <i className="bi bi-envelope me-2"></i>
                    Follow Up
                  </h6>
                  <p className="small text-muted mb-0">
                    Send a polite follow-up email 1-2 weeks after applying if you haven't heard back.
                  </p>
                </div>
              </Col>
              <Col md={4}>
                <div className="mb-3">
                  <h6 className="text-primary">
                    <i className="bi bi-search me-2"></i>
                    Track Your Applications
                  </h6>
                  <p className="small text-muted mb-0">
                    Keep track of all applications, interview dates, and follow-ups in one place.
                  </p>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
};

export default AppliedJobs;
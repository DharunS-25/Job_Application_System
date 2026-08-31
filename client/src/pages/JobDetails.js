import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getJob } from '../features/jobs/jobSlice';
import jobService from '../features/jobs/jobService';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner, Modal, Form } from 'react-bootstrap';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { job, isLoading, error } = useSelector((state) => state.jobs);
  const { user } = useSelector((state) => state.auth);
  
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    dispatch(getJob(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (job && user) {
      // Check if user has already applied
      const applicationExists = job.applicants?.some(
        applicant => applicant.user && applicant.user.toString() === user.id
      );
      setHasApplied(applicationExists);
    }
  }, [job, user]);

  const handleApply = async () => {
    if (!user) {
      toast.info('Please login to apply for this job');
      navigate('/login', { state: { from: `/jobs/${id}` } });
      return;
    }

    if (hasApplied) {
      toast.info('You have already applied for this job');
      return;
    }

    setShowApplyModal(true);
  };

  const handleSubmitApplication = async () => {
    setIsApplying(true);
    try {
      // Use jobService.applyForJob instead of undefined applyForJob
      await jobService.applyForJob(id, { coverLetter });
      toast.success('Application submitted successfully!');
      setShowApplyModal(false);
      setCoverLetter('');
      setHasApplied(true);
      
      // Refresh job details to show updated applicant count
      dispatch(getJob(id));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit application');
    } finally {
      setIsApplying(false);
    }
  };

  const getTypeBadge = (type) => {
    const badgeColors = {
      'Full-time': 'primary',
      'Part-time': 'success',
      'Contract': 'warning',
      'Internship': 'info',
      'Remote': 'dark'
    };
    return badgeColors[type] || 'secondary';
  };

  const formatSalary = (salary) => {
    if (!salary || (!salary.min && !salary.max)) {
      return 'Salary negotiable';
    }
    if (salary.min && salary.max) {
      return `${salary.currency || 'USD'} ${salary.min.toLocaleString()} - ${salary.max.toLocaleString()}`;
    }
    return salary.min 
      ? `From ${salary.currency || 'USD'} ${salary.min.toLocaleString()}`
      : `Up to ${salary.currency || 'USD'} ${salary.max.toLocaleString()}`;
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading job details..." fullScreen />;
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Error Loading Job</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={() => navigate('/jobs')}>
            Back to Jobs
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!job) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>Job Not Found</Alert.Heading>
          <p>The job you're looking for doesn't exist or has been removed.</p>
          <Button variant="outline-warning" onClick={() => navigate('/jobs')}>
            Browse Available Jobs
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      {/* Application Modal */}
      <Modal show={showApplyModal} onHide={() => setShowApplyModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Apply for {job.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Cover Letter (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Tell the employer why you're a good fit for this position..."
              />
            </Form.Group>
            <Alert variant="info" className="small">
              <i className="bi bi-info-circle me-2"></i>
              Your resume and profile information will be included with this application.
            </Alert>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowApplyModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSubmitApplication}
            disabled={isApplying}
          >
            {isApplying ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  className="me-2"
                />
                Submitting...
              </>
            ) : (
              'Submit Application'
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Breadcrumb */}
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <a href="/jobs" onClick={(e) => { e.preventDefault(); navigate('/jobs'); }}>
              Jobs
            </a>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {job.title}
          </li>
        </ol>
      </nav>

      <Row>
        <Col lg={8}>
          {/* Job Header */}
          <Card className="mb-4 shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h1 className="h2 mb-2">{job.title}</h1>
                  <div className="d-flex align-items-center mb-3">
                    <span className="text-muted me-3">
                      <i className="bi bi-building me-1"></i>
                      {job.company}
                    </span>
                    <span className="text-muted">
                      <i className="bi bi-geo-alt me-1"></i>
                      {job.location}
                    </span>
                  </div>
                </div>
                <Badge bg={getTypeBadge(job.type)} className="fs-6 px-3 py-2">
                  {job.type}
                </Badge>
              </div>

              {/* Stats */}
              <div className="d-flex flex-wrap gap-3 mb-4">
                <div className="d-flex align-items-center">
                  <i className="bi bi-people fs-4 text-primary me-2"></i>
                  <div>
                    <div className="small text-muted">Applicants</div>
                    <div className="fw-bold">{job.applicants?.length || 0}</div>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <i className="bi bi-eye fs-4 text-primary me-2"></i>
                  <div>
                    <div className="small text-muted">Views</div>
                    <div className="fw-bold">{job.views || 0}</div>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <i className="bi bi-calendar fs-4 text-primary me-2"></i>
                  <div>
                    <div className="small text-muted">Posted</div>
                    <div className="fw-bold">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Apply Button */}
              <div className="mb-4">
                <Button 
                  variant={hasApplied ? "success" : "primary"} 
                  size="lg"
                  onClick={handleApply}
                  disabled={hasApplied}
                  className="w-100"
                >
                  {hasApplied ? (
                    <>
                      <i className="bi bi-check-circle me-2"></i>
                      Applied Successfully
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send me-2"></i>
                      Apply Now
                    </>
                  )}
                </Button>
                {hasApplied && (
                  <div className="text-center mt-2 small text-success">
                    <i className="bi bi-info-circle me-1"></i>
                    You've already applied for this position
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>

          {/* Job Details */}
          <Card className="mb-4 shadow-sm">
            <Card.Body>
              <h3 className="h4 mb-4">
                <i className="bi bi-file-text me-2"></i>
                Job Description
              </h3>
              <div className="mb-4">
                <p style={{ whiteSpace: 'pre-line' }}>{job.description}</p>
              </div>

              {job.requirements && job.requirements.length > 0 && (
                <>
                  <h4 className="h5 mb-3">
                    <i className="bi bi-list-check me-2"></i>
                    Requirements
                  </h4>
                  <ul className="mb-4">
                    {job.requirements.map((req, index) => (
                      <li key={index} className="mb-2">
                        <i className="bi bi-check-circle text-success me-2"></i>
                        {req}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {job.responsibilities && job.responsibilities.length > 0 && (
                <>
                  <h4 className="h5 mb-3">
                    <i className="bi bi-card-checklist me-2"></i>
                    Responsibilities
                  </h4>
                  <ul className="mb-4">
                    {job.responsibilities.map((resp, index) => (
                      <li key={index} className="mb-2">
                        <i className="bi bi-arrow-right-short text-primary me-2"></i>
                        {resp}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {job.benefits && job.benefits.length > 0 && (
                <>
                  <h4 className="h5 mb-3">
                    <i className="bi bi-gift me-2"></i>
                    Benefits
                  </h4>
                  <div className="d-flex flex-wrap gap-2">
                    {job.benefits.map((benefit, index) => (
                      <Badge key={index} bg="success" className="p-2">
                        <i className="bi bi-check-circle me-2"></i>
                        {benefit}
                      </Badge>
                    ))}
                  </div>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Sidebar */}
        <Col lg={4}>
          <Card className="sticky-top shadow-sm" style={{ top: '20px' }}>
            <Card.Body>
              <h5 className="mb-4">
                <i className="bi bi-info-circle me-2"></i>
                Job Overview
              </h5>

              <div className="mb-4">
                <h6 className="text-muted small mb-2">Salary</h6>
                <div className="d-flex align-items-center">
                  <i className="bi bi-cash-coin fs-4 text-success me-3"></i>
                  <div>
                    <div className="fw-bold fs-5">{formatSalary(job.salary)}</div>
                    <small className="text-muted">per year</small>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6 className="text-muted small mb-2">Experience Level</h6>
                <div className="d-flex align-items-center">
                  <i className="bi bi-graph-up fs-4 text-primary me-3"></i>
                  <span className="fw-bold">{job.experienceLevel || 'Not specified'}</span>
                </div>
              </div>

              {job.category && (
                <div className="mb-4">
                  <h6 className="text-muted small mb-2">Category</h6>
                  <div className="d-flex align-items-center">
                    <i className="bi bi-tag fs-4 text-info me-3"></i>
                    <Badge bg="info" className="fs-6">{job.category}</Badge>
                  </div>
                </div>
              )}

              {job.skills && job.skills.length > 0 && (
                <div className="mb-4">
                  <h6 className="text-muted small mb-2">Required Skills</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {job.skills.map((skill, index) => (
                      <Badge key={index} bg="light" text="dark" className="p-2">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <hr className="my-4" />

              <div className="mb-3">
                <h6 className="text-muted small mb-2">Posted By</h6>
                <div className="d-flex align-items-center">
                  <i className="bi bi-person-circle fs-4 text-secondary me-3"></i>
                  <div>
                    <div className="fw-bold">{job.postedBy?.name || 'Company'}</div>
                    <small className="text-muted">Recruiter</small>
                  </div>
                </div>
              </div>

              <div className="d-grid gap-2 mt-4">
                <Button variant="outline-primary" onClick={() => window.print()}>
                  <i className="bi bi-printer me-2"></i>
                  Print Job Details
                </Button>
                <Button variant="outline-secondary" onClick={() => navigate('/jobs')}>
                  <i className="bi bi-arrow-left me-2"></i>
                  Back to Jobs
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default JobDetails;
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import axios from '../utils/axiosConfig';
import { Container, Card, Form, Button, Alert, Spinner, Tabs, Tab, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

const Profile = () => {
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('profile');
  const [editMode, setEditMode] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    skills: ''
  });

  useEffect(() => {
    console.log('🔍 Profile component mounted. User:', user);
    
    if (!user || !token) {
      console.log('⚠️ No user or token found, redirecting to login');
      navigate('/login');
      return;
    }
    
    fetchProfile();
  }, [user, token, navigate]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      console.log('📡 Fetching profile...');
      
      // Try multiple endpoints
      let response;
      let endpointTried = '';
      
      try {
        // Try /api/users/me first
        endpointTried = '/api/users/me';
        response = await axios.get(endpointTried);
        console.log('✅ Profile loaded from /api/users/me');
      } catch (error1) {
        console.log('⚠️ /api/users/me failed, trying /api/auth/me');
        
        try {
          // Try /api/auth/me
          endpointTried = '/api/auth/me';
          response = await axios.get(endpointTried);
          console.log('✅ Profile loaded from /api/auth/me');
        } catch (error2) {
          console.log('⚠️ /api/auth/me failed, trying /api/users/:id');
          
          // Try direct user endpoint
          endpointTried = `/api/users/${user.id}`;
          response = await axios.get(endpointTried);
          console.log('✅ Profile loaded from /api/users/:id');
        }
      }
      
      console.log('📦 Response data:', response.data);
      
      if (response.data && response.data.success) {
        const userData = response.data.data;
        setProfile(userData);
        
        // Update form data
        setFormData({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          address: userData.address || '',
          skills: Array.isArray(userData.skills) ? userData.skills.join(', ') : userData.skills || ''
        });
        
        console.log('✅ Profile loaded successfully');
      } else {
        throw new Error(response.data?.error || 'Invalid response format');
      }
    } catch (err) {
      console.error('❌ Profile fetch error:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        url: err.config?.url
      });
    
    } finally {
      setLoading(false);
    }
  };

  const createDefaultProfile = () => {
    const defaultProfile = {
      _id: user?.id || user?._id,
      name: user?.name ,
      email: user?.email ,
      phone: '',
      address: '',
      skills: [],
      education: [],
      experience: [],
      resume: null,
      profilePicture: null
    };
    
    setProfile(defaultProfile);
    
    setFormData({
      name: defaultProfile.name,
      email: defaultProfile.email,
      phone: defaultProfile.phone,
      address: defaultProfile.address,
      skills: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updateData = {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        skills: formData.skills.split(',').map(skill => skill.trim()).filter(skill => skill)
      };

      console.log('📤 Updating profile with data:', updateData);

      const response = await axios.put(`/api/users/${profile._id}`, updateData);
      
      if (response.data.success) {
        setProfile(response.data.data);
        setSuccess('Profile updated successfully!');
        setEditMode(false);
        
        // Update Redux user data
        const updatedUser = {
          ...user,
          name: formData.name
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      console.error('Update error:', err);
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5000000) {
      setError('File size must be less than 5MB');
      return;
    }

    const allowedTypes = ['application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    
    if (!allowedTypes.includes(file.type)) {
      setError('Only PDF, DOC, and DOCX files are allowed');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      setSaving(true);
      const response = await axios.put('/api/users/upload/resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        setProfile({ 
          ...profile, 
          resume: response.data.data 
        });
        setSuccess('Resume uploaded successfully!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload resume');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Only image files are allowed');
      return;
    }

    const formData = new FormData();
    formData.append('photo', file);

    try {
      setSaving(true);
      const response = await axios.put('/api/users/upload/photo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        setProfile({ 
          ...profile, 
          profilePicture: response.data.data 
        });
        setSuccess('Profile photo updated successfully!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload photo');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading profile..." fullScreen />;
  }

  if (!user) {
    return (
      <Container className="py-5">
        <Alert variant="warning" className="text-center">
          <Alert.Heading>Authentication Required</Alert.Heading>
          <p>Please login to view your profile.</p>
          <Button onClick={() => navigate('/login')} variant="outline-warning" className="mt-2">
            Go to Login
          </Button>
        </Alert>
      </Container>
    );
  }

  // Use profile or fallback to form data
  const displayProfile = profile || {
    _id: user?.id,
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    address: formData.address,
    skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
    education: [],
    experience: [],
    resume: null,
    profilePicture: null
  };

  return (
    <Container className="py-5">
      <div className="mb-4">
        <h1 className="mb-3">
          <i className="bi bi-person-circle me-2"></i>
          My Profile
        </h1>
        <p className="text-muted">
          Manage your personal information, resume, and profile photo
        </p>
      </div>
      
      {error && (
        <Alert variant="warning" dismissible onClose={() => setError('')}>
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle me-2"></i>
            Note
          </Alert.Heading>
          <p>{error}</p>
          <small className="text-muted d-block mt-2">
            <i className="bi bi-info-circle me-1"></i>
            Basic profile functionality is available
          </small>
        </Alert>
      )}
      
      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess('')}>
          <Alert.Heading>
            <i className="bi bi-check-circle me-2"></i>
            Success!
          </Alert.Heading>
          <p>{success}</p>
        </Alert>
      )}
      
      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
        <Tab eventKey="profile" title="Profile Info">
          <Card className="shadow-sm">
            <Card.Header className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Personal Information</h5>
              <Button 
                variant={editMode ? "secondary" : "primary"} 
                size="sm"
                onClick={() => setEditMode(!editMode)}
                disabled={saving}
              >
                {editMode ? (
                  <>
                    <i className="bi bi-x-circle me-1"></i>
                    Cancel Edit
                  </>
                ) : (
                  <>
                    <i className="bi bi-pencil me-1"></i>
                    Edit Profile
                  </>
                )}
              </Button>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-semibold">Full Name</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        readOnly={!editMode}
                        required
                        placeholder="Enter your full name"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-semibold">Email Address</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        readOnly
                        disabled
                        className="bg-light"
                      />
                      <Form.Text className="text-muted">
                        <i className="bi bi-lock me-1"></i>
                        Email cannot be changed
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>
                
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-semibold">Phone Number</Form.Label>
                      <Form.Control
                        type="text"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        readOnly={!editMode}
                        placeholder="Enter your Phone Number"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-semibold">Address</Form.Label>
                      <Form.Control
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        readOnly={!editMode}
                        placeholder="Enter your Address"
                      />
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-4">
                  <Form.Label className="fw-semibold">
                    Skills <small className="text-muted">(comma separated)</small>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleInputChange}
                    readOnly={!editMode}
                    placeholder="JavaScript, React, Node.js, MongoDB"
                  />
                  <Form.Text className="text-muted">
                    Separate skills with commas (e.g., "JavaScript, React, Node.js")
                  </Form.Text>
                </Form.Group>
                
                {editMode && (
                  <div className="d-flex gap-2">
                    <Button 
                      type="submit" 
                      variant="primary" 
                      disabled={saving}
                      className="px-4"
                    >
                      {saving ? (
                        <>
                          <Spinner
                            as="span"
                            animation="border"
                            size="sm"
                            role="status"
                            aria-hidden="true"
                            className="me-2"
                          />
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle me-1"></i>
                          Save Changes
                        </>
                      )}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline-secondary"
                      onClick={() => {
                        setEditMode(false);
                        // Reset form data from profile
                        if (profile) {
                          setFormData({
                            name: profile.name || '',
                            email: profile.email || '',
                            phone: profile.phone || '',
                            address: profile.address || '',
                            skills: Array.isArray(profile.skills) ? 
                                   profile.skills.join(', ') : profile.skills || ''
                          });
                        }
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </Form>
            </Card.Body>
          </Card>
          
          {/* Profile Info Summary */}
          {!editMode && (
            <Card className="shadow-sm mt-4">
              <Card.Header className="bg-white">
                <h6 className="mb-0">
                  <i className="bi bi-info-circle me-2"></i>
                  Profile Summary
                </h6>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <div className="mb-3">
                      <small className="text-muted d-block">Full Name</small>
                      <div className="fw-semibold">{displayProfile.name}</div>
                    </div>
                    <div className="mb-3">
                      <small className="text-muted d-block">Email</small>
                      <div className="fw-semibold">{displayProfile.email}</div>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="mb-3">
                      <small className="text-muted d-block">Phone</small>
                      <div className="fw-semibold">
                        {displayProfile.phone || <span className="text-muted">Not provided</span>}
                      </div>
                    </div>
                    <div className="mb-3">
                      <small className="text-muted d-block">Address</small>
                      <div className="fw-semibold">
                        {displayProfile.address || <span className="text-muted">Not provided</span>}
                      </div>
                    </div>
                  </Col>
                </Row>
                {displayProfile.skills && displayProfile.skills.length > 0 && (
                  <div className="mt-3">
                    <small className="text-muted d-block mb-2">Skills</small>
                    <div className="d-flex flex-wrap gap-2">
                      {displayProfile.skills.map((skill, index) => (
                        <span key={index} className="badge bg-light text-dark border px-3 py-2">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          )}
        </Tab>
        
        <Tab eventKey="resume" title="Resume">
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">
                <i className="bi bi-file-text me-2"></i>
                Resume Management
              </h5>
            </Card.Header>
            <Card.Body>
              <Alert variant="info" className="mb-4">
                <i className="bi bi-info-circle me-2"></i>
                Upload your resume to apply for jobs faster. Employers can view your resume when you apply.
              </Alert>
              
              <Form.Group className="mb-4">
                <Form.Label className="fw-semibold">Upload Resume (PDF/DOC/DOCX)</Form.Label>
                <Form.Control
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  disabled={saving}
                />
                <Form.Text className="text-muted">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  Maximum file size: 5MB. Supported formats: PDF, DOC, DOCX
                </Form.Text>
              </Form.Group>
              
              {displayProfile.resume && (
                <div className="mt-4 p-4 border rounded bg-light">
                  <h6>Current Resume</h6>
                  <div className="d-flex align-items-center">
                    <div className="bg-primary text-white rounded p-3 me-3">
                      <i className="bi bi-file-text fs-4"></i>
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-bold">{displayProfile.resume.filename || 'resume.pdf'}</div>
                      {displayProfile.resume.uploadedAt && (
                        <small className="text-muted">
                          <i className="bi bi-calendar me-1"></i>
                          Uploaded: {new Date(displayProfile.resume.uploadedAt).toLocaleDateString()}
                        </small>
                      )}
                    </div>
                    <Button 
                      variant="outline-primary" 
                      size="sm"
                      className="ms-3"
                      onClick={() => {
                        if (displayProfile.resume?.path) {
                          window.open(`http://localhost:5000${displayProfile.resume.path}`, '_blank');
                        } else {
                          alert('Resume is not available for download');
                        }
                      }}
                      disabled={!displayProfile.resume?.path}
                    >
                      <i className="bi bi-download me-1"></i>
                      Download
                    </Button>
                  </div>
                </div>
              )}
              
              {!displayProfile.resume && (
                <div className="text-center py-5">
                  <div className="mb-4">
                    <i className="bi bi-file-text fs-1 text-muted"></i>
                  </div>
                  <h5 className="mb-3">No Resume Uploaded</h5>
                  <p className="text-muted mb-4">
                    Upload your resume to start applying for jobs
                  </p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="photo" title="Profile Photo">
          <Card className="shadow-sm">
            <Card.Header className="bg-white">
              <h5 className="mb-0">
                <i className="bi bi-camera me-2"></i>
                Profile Photo
              </h5>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-4">
                <Form.Label className="fw-semibold">Upload Profile Photo</Form.Label>
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={saving}
                />
                <Form.Text className="text-muted">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  Supported formats: JPG, PNG, GIF, WebP
                </Form.Text>
              </Form.Group>
              
              <div className="mt-4">
                <h6>Current Photo</h6>
                <div className="text-center py-4">
                  {displayProfile.profilePicture ? (
                    <div className="d-flex flex-column align-items-center">
                      <img 
                        src={`http://localhost:5000${displayProfile.profilePicture}`}
                        alt="Profile"
                        className="img-thumbnail rounded-circle mb-3"
                        style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextElementSibling.style.display = 'flex';
                        }}
                      />
                      <div 
                        className="rounded-circle bg-light d-flex align-items-center justify-content-center mb-3"
                        style={{ width: '150px', height: '150px', display: 'none' }}
                      >
                        <i className="bi bi-person fs-1 text-muted"></i>
                      </div>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => {
                          setProfile({ ...displayProfile, profilePicture: null });
                          setSuccess('Profile photo removed');
                          setTimeout(() => setSuccess(''), 3000);
                        }}
                      >
                        <i className="bi bi-trash me-1"></i>
                        Remove Photo
                      </Button>
                    </div>
                  ) : (
                    <div className="d-flex flex-column align-items-center">
                      <div 
                        className="rounded-circle bg-light d-flex align-items-center justify-content-center mb-3"
                        style={{ width: '150px', height: '150px' }}
                      >
                        <i className="bi bi-person fs-1 text-muted"></i>
                      </div>
                      <p className="text-muted">No profile photo uploaded</p>
                    </div>
                  )}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  );
};

export default Profile;
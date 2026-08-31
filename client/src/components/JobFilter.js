import React, { useState, useEffect } from 'react';
import { Form, Row, Col, Button, Accordion } from 'react-bootstrap';
import PropTypes from 'prop-types';

const JobFilter = ({ onFilter, initialFilters = {} }) => {
  const [filters, setFilters] = useState({
    title: initialFilters.title || '',
    location: initialFilters.location || '',
    type: initialFilters.type || '',
    experienceLevel: initialFilters.experienceLevel || '',
    minSalary: initialFilters.minSalary || '',
    category: initialFilters.category || ''
  });

  const [openFilter, setOpenFilter] = useState(false);

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];
  const experienceLevels = ['Entry', 'Mid', 'Senior'];
  const categories = ['IT', 'Marketing', 'Finance', 'Healthcare', 'Education', 'Sales', 'Other'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilter(filters);
  };

  const handleReset = () => {
    const resetFilters = {
      title: '',
      location: '',
      type: '',
      experienceLevel: '',
      minSalary: '',
      category: ''
    };
    setFilters(resetFilters);
    onFilter(resetFilters);
  };

  const handleQuickFilter = (type, value) => {
    setFilters(prev => ({
      ...prev,
      [type]: value
    }));
  };

  useEffect(() => {
    if (initialFilters) {
      setFilters(initialFilters);
    }
  }, [initialFilters]);

  return (
    <div className="bg-white p-4 rounded shadow-sm mb-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="mb-0">
          <i className="bi bi-funnel me-2"></i>
          Filter Jobs
        </h5>
        <Button 
          variant="link" 
          className="p-0 text-decoration-none"
          onClick={() => setOpenFilter(!openFilter)}
        >
          {openFilter ? 'Hide Filters' : 'Show Filters'}
          <i className={`bi bi-chevron-${openFilter ? 'up' : 'down'} ms-1`}></i>
        </Button>
      </div>

      {openFilter && (
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col md={6} lg={4}>
              <Form.Group>
                <Form.Label className="small fw-semibold">
                  <i className="bi bi-search me-1"></i>
                  Job Title
                </Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  placeholder="e.g. Software Developer"
                  value={filters.title}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            <Col md={6} lg={4}>
              <Form.Group>
                <Form.Label className="small fw-semibold">
                  <i className="bi bi-geo-alt me-1"></i>
                  Location
                </Form.Label>
                <Form.Control
                  type="text"
                  name="location"
                  placeholder="e.g. Remote, New York"
                  value={filters.location}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            <Col md={6} lg={4}>
              <Form.Group>
                <Form.Label className="small fw-semibold">
                  <i className="bi bi-briefcase me-1"></i>
                  Job Type
                </Form.Label>
                <Form.Select
                  name="type"
                  value={filters.type}
                  onChange={handleChange}
                >
                  <option value="">All Types</option>
                  {jobTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6} lg={4}>
              <Form.Group>
                <Form.Label className="small fw-semibold">
                  <i className="bi bi-graph-up me-1"></i>
                  Experience Level
                </Form.Label>
                <Form.Select
                  name="experienceLevel"
                  value={filters.experienceLevel}
                  onChange={handleChange}
                >
                  <option value="">All Levels</option>
                  {experienceLevels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6} lg={4}>
              <Form.Group>
                <Form.Label className="small fw-semibold">
                  <i className="bi bi-cash-coin me-1"></i>
                  Min Salary ($)
                </Form.Label>
                <Form.Control
                  type="number"
                  name="minSalary"
                  placeholder="e.g. 50000"
                  value={filters.minSalary}
                  onChange={handleChange}
                  min="0"
                />
              </Form.Group>
            </Col>

            <Col md={6} lg={4}>
              <Form.Group>
                <Form.Label className="small fw-semibold">
                  <i className="bi bi-tags me-1"></i>
                  Category
                </Form.Label>
                <Form.Select
                  name="category"
                  value={filters.category}
                  onChange={handleChange}
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <div className="d-flex justify-content-between mt-4">
            <div className="d-flex gap-2 flex-wrap">
              <Button 
                type="button" 
                variant="outline-primary" 
                size="sm"
                onClick={() => handleQuickFilter('type', 'Remote')}
                active={filters.type === 'Remote'}
              >
                <i className="bi bi-laptop me-1"></i>
                Remote
              </Button>
              <Button 
                type="button" 
                variant="outline-primary" 
                size="sm"
                onClick={() => handleQuickFilter('type', 'Full-time')}
                active={filters.type === 'Full-time'}
              >
                <i className="bi bi-clock me-1"></i>
                Full-time
              </Button>
              <Button 
                type="button" 
                variant="outline-primary" 
                size="sm"
                onClick={() => handleQuickFilter('experienceLevel', 'Entry')}
                active={filters.experienceLevel === 'Entry'}
              >
                Entry Level
              </Button>
            </div>
            
            <div className="d-flex gap-2">
              <Button 
                type="button" 
                variant="outline-secondary" 
                onClick={handleReset}
              >
                <i className="bi bi-x-circle me-1"></i>
                Clear All
              </Button>
              <Button 
                type="submit" 
                variant="primary"
              >
                <i className="bi bi-search me-1"></i>
                Apply Filters
              </Button>
            </div>
          </div>
        </Form>
      )}
    </div>
  );
};

JobFilter.propTypes = {
  onFilter: PropTypes.func.isRequired,
  initialFilters: PropTypes.object
};

export default JobFilter;
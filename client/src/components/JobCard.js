import React from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import './JobCard.css'; // Import modern job card styles

const JobCard = ({ job }) => {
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

  const getExperienceBadge = (level) => {
    const badgeColors = {
      'Entry': 'success',
      'Mid': 'primary',
      'Senior': 'dark'
    };
    return badgeColors[level] || 'secondary';
  };

  const formatSalary = (salary) => {
    if (!salary) return 'Salary not disclosed';
    if (salary.min && salary.max) {
      return `${salary.currency || 'USD'} ${salary.min.toLocaleString()} - ${salary.max.toLocaleString()}`;
    }
    return 'Salary negotiable';
  };

  return (
    <Card className="job-card-modern h-100">
      <div className="job-badge">{job.type}</div>
      <Card.Body className="d-flex flex-column">
        <div className="job-icon">
          <i className="bi bi-briefcase-fill"></i>
        </div>
        
        <Card.Title className="job-title">{job.title}</Card.Title>
        <Card.Subtitle className="company-name mb-3">
          <i className="bi bi-building me-1"></i>
          {job.company}
        </Card.Subtitle>
        
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="salary-chip">
            <i className="bi bi-cash-coin me-1"></i>
            {formatSalary(job.salary)}
          </span>
          <span className="location-text">
            <i className="bi bi-geo-alt me-1"></i>
            {job.location}
          </span>
        </div>
        
        <div className="d-flex flex-wrap gap-2 mb-3">
          {job.skills && job.skills.slice(0, 3).map((skill, index) => (
            <span key={index} className="skill-tag">{skill}</span>
          ))}
          {job.experienceLevel && (
            <span className={`experience-tag experience-${getExperienceBadge(job.experienceLevel)}`}>
              <i className="bi bi-graph-up me-1"></i>
              {job.experienceLevel}
            </span>
          )}
        </div>
        
        <Card.Text className="job-description">
          {job.description.substring(0, 100)}...
        </Card.Text>
        
        <div className="mt-auto">
          <Button 
            as={Link} 
            to={`/jobs/${job._id}`} 
            variant="primary" 
            className="view-details-btn w-100"
          >
            <i className="bi bi-eye me-2"></i>
            View Details
            <i className="bi bi-arrow-right ms-2"></i>
          </Button>
        </div>
      </Card.Body>
      <Card.Footer className="job-footer">
        <small>
          <i className="bi bi-clock me-1"></i>
          Posted {new Date(job.createdAt).toLocaleDateString()}
        </small>
        {job.views && (
          <small>
            <i className="bi bi-eye me-1 ms-3"></i>
            {job.views} views
          </small>
        )}
      </Card.Footer>
    </Card>
  );
};

JobCard.propTypes = {
  job: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    company: PropTypes.string.isRequired,
    location: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    experienceLevel: PropTypes.string,
    description: PropTypes.string.isRequired,
    salary: PropTypes.shape({
      min: PropTypes.number,
      max: PropTypes.number,
      currency: PropTypes.string
    }),
    skills: PropTypes.arrayOf(PropTypes.string),
    createdAt: PropTypes.string.isRequired,
    views: PropTypes.number
  }).isRequired
};

export default JobCard;
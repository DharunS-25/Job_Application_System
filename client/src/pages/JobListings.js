import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getJobs } from '../features/jobs/jobSlice';
import JobCard from '../components/JobCard';
import JobFilter from '../components/JobFilter';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Container, 
  Row, 
  Col, 
  Pagination, 
  Alert, 
  Badge,
  Button
} from 'react-bootstrap';

const JobListings = () => {
  const dispatch = useDispatch();
  const { jobs, isLoading, error, total } = useSelector((state) => state.jobs);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('-createdAt');

  const limit = 12;

  useEffect(() => {
    const params = {
      page: currentPage,
      limit,
      sort: sortBy,
      ...filters
    };
    dispatch(getJobs(params));
  }, [dispatch, currentPage, filters, sortBy]);

  const handleFilter = (filterValues) => {
    setFilters(filterValues);
    setCurrentPage(1);
  };

  const handleSortChange = (sortOption) => {
    setSortBy(sortOption);
    setCurrentPage(1);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  const renderPagination = () => {
    const totalPages = Math.ceil(total / limit);
    if (totalPages <= 1) return null;

    const items = [];

    // Previous button
    items.push(
      <Pagination.Prev 
        key="prev"
        disabled={currentPage === 1}
        onClick={() => handlePageChange(currentPage - 1)}
      />
    );

    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <Pagination.Item 
          key={i}
          active={i === currentPage}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </Pagination.Item>
      );
    }

    // Next button
    items.push(
      <Pagination.Next 
        key="next"
        disabled={currentPage === totalPages}
        onClick={() => handlePageChange(currentPage + 1)}
      />
    );

    return (
      <div className="d-flex justify-content-center mt-5">
        <Pagination className="mb-0">{items}</Pagination>
      </div>
    );
  };

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger" className="text-center">
          <Alert.Heading>
            <i className="bi bi-exclamation-triangle me-2"></i>
            Error Loading Jobs
          </Alert.Heading>
          <p>{error}</p>
          <Button 
            variant="outline-danger" 
            onClick={() => {
              setFilters({});
              setCurrentPage(1);
              dispatch(getJobs({ page: 1, limit }));
            }}
          >
            Try Again
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row className="mb-4">
        <Col>
          <h1 className="mb-2">
            <i className="bi bi-briefcase me-2"></i>
            Job Listings
          </h1>
          <p className="text-muted">
            Find your dream job from our collection of opportunities
          </p>
        </Col>
        <Col className="text-end">
          <Badge bg="light" text="dark" className="p-3">
            <span className="h5 mb-0">{total || 0}</span>
            <br />
            <small>Jobs Available</small>
          </Badge>
        </Col>
      </Row>

      <JobFilter onFilter={handleFilter} initialFilters={filters} />

      {/* Sort Options */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <span className="text-muted me-2">Sort by:</span>
          <Button
            variant={sortBy === '-createdAt' ? 'primary' : 'outline-primary'}
            size="sm"
            className="me-2"
            onClick={() => handleSortChange('-createdAt')}
          >
            Newest
          </Button>
          <Button
            variant={sortBy === 'salary.min' ? 'primary' : 'outline-primary'}
            size="sm"
            className="me-2"
            onClick={() => handleSortChange('salary.min')}
          >
            Salary (High to Low)
          </Button>
        </div>
        <div className="text-muted">
          Page {currentPage} of {Math.ceil((total || 0) / limit)}
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner message="Loading jobs..." fullScreen />
      ) : (!jobs || jobs.length === 0) ? (
        <Alert variant="info" className="text-center">
          <Alert.Heading>
            <i className="bi bi-search me-2"></i>
            No jobs found
          </Alert.Heading>
          <p>Try adjusting your search filters or check back later for new opportunities.</p>
          <Button 
            variant="outline-info" 
            onClick={() => {
              setFilters({});
              setCurrentPage(1);
            }}
          >
            Clear Filters
          </Button>
        </Alert>
      ) : (
        <>
          <Row className="g-4">
            {jobs.map((job) => (
              <Col key={job._id} xs={12} md={6} lg={4}>
                <JobCard job={job} />
              </Col>
            ))}
          </Row>

          {renderPagination()}
        </>
      )}
    </Container>
  );
};

export default JobListings;
import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Button } from 'react-bootstrap';

const NotFound = () => {
  return (
    <Container className="py-5 text-center">
      <h1 className="display-1">404</h1>
      <h2 className="mb-4">Page Not Found</h2>
      <p className="lead mb-4">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Button as={Link} to="/" variant="primary" size="lg">
        Go Back to Home
      </Button>
    </Container>
  );
};

export default NotFound;
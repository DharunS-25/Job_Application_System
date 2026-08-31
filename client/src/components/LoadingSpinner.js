import React from 'react';
import { Spinner, Container } from 'react-bootstrap';

const LoadingSpinner = ({ message, fullScreen = false, size = 'lg' }) => {
  const spinner = (
    <div className="d-flex flex-column align-items-center justify-content-center p-5">
      <Spinner 
        animation="border" 
        role="status" 
        variant="primary"
        style={{ width: size === 'lg' ? '3rem' : '2rem', height: size === 'lg' ? '3rem' : '2rem' }}
      >
        <span className="visually-hidden">Loading...</span>
      </Spinner>
      {message && (
        <p className="mt-3 text-muted">
          <i className="bi bi-hourglass-split me-2"></i>
          {message}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <Container 
        fluid 
        className="d-flex align-items-center justify-content-center" 
        style={{ minHeight: '80vh' }}
      >
        {spinner}
      </Container>
    );
  }

  return spinner;
};

export default LoadingSpinner;
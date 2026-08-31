import React from 'react';
import { Container } from 'react-bootstrap';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark text-white py-3">
      <Container>

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center text-center text-md-start gap-2">

          {/* Logo + Title */}
          <h6 className="mb-0 fw-semibold">
            <i className="bi bi-briefcase me-2"></i>
            JobPortal
          </h6>

          {/* Description */}
          <small className="text-light mb-0">
            Your dream job Become Truth !!!
          </small>

          {/* Social Icons */}
          <div className="d-flex gap-3 fs-6">
            <a href="#facebook" className="text-light">
              <i className="bi bi-facebook"></i>
            </a>
            <a href="#twitter" className="text-light">
              <i className="bi bi-twitter"></i>
            </a>
            <a href="#linkedin" className="text-light">
              <i className="bi bi-linkedin"></i>
            </a>
            <a href="#instagram" className="text-light">
              <i className="bi bi-instagram"></i>
            </a>
          </div>

          {/* Copyright */}
          <small className="text-secondary mb-0">
            © {currentYear} JobPortal
          </small>

        </div>

      </Container>
    </footer>
  );
};

export default Footer;

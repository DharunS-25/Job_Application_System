import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import { Navbar, Nav, Container, NavDropdown, Button } from 'react-bootstrap';

const CustomNavbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    setExpanded(false);
  };

  const handleNavClick = () => {
    setExpanded(false);
  };

  return (
    <Navbar
      bg="dark"
      variant="dark"
      expand="lg"
      expanded={expanded}
      onToggle={setExpanded}
    >
      <Container>
        {/* Brand */}
        <Navbar.Brand as={Link} to="/" onClick={handleNavClick}>
          <i className="bi bi-briefcase me-2"></i>
          JobPortal
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">

          {/* LEFT SIDE */}
          <Nav className="me-auto">

            {/* FIND JOBS DROPDOWN */}
            <NavDropdown
              title={
                <>
                  <i className="bi bi-search me-1"></i>
                  Find Jobs
                </>
              }
              id="jobs-dropdown"
            >
              <NavDropdown.Item
                as={Link}
                to="/jobs"
                onClick={handleNavClick}
              >
                <i className="bi bi-briefcase me-2"></i>
                Browse Jobs
              </NavDropdown.Item>

              {user?.role === 'user' && (
                <>
                  <NavDropdown.Item
                    as={Link}
                    to="/profile"
                    onClick={handleNavClick}
                  >
                    <i className="bi bi-person me-2"></i>
                    Profile
                  </NavDropdown.Item>

                  <NavDropdown.Item
                    as={Link}
                    to="/applied-jobs"
                    onClick={handleNavClick}
                  >
                    <i className="bi bi-file-text me-2"></i>
                    My Applications
                  </NavDropdown.Item>
                </>
              )}
            </NavDropdown>

            {/* Admin only */}
            {user?.role === 'admin' && (
              <Nav.Link as={Link} to="/admin" onClick={handleNavClick}>
                <i className="bi bi-speedometer2 me-1"></i>
                Admin
              </Nav.Link>
            )}
          </Nav>

          {/* RIGHT SIDE */}
          <Nav>
            {user ? (
              <NavDropdown
                title={
                  <>
                    <i className="bi bi-person-circle me-2"></i>
                    {user.name}
                  </>
                }
                id="user-dropdown"
                align="end"
              >
                <NavDropdown.Item onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Button
                  as={Link}
                  to="/login"
                  variant="outline-light"
                  className="me-2"
                  onClick={handleNavClick}
                >
                  <i className="bi bi-box-arrow-in-right me-1"></i>
                  Login
                </Button>

                <Button
                  as={Link}
                  to="/register"
                  variant="primary"
                  onClick={handleNavClick}
                >
                  <i className="bi bi-person-plus me-1"></i>
                  Register
                </Button>
              </>
            )}
          </Nav>

        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default CustomNavbar;

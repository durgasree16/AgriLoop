import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { useAuth } from '../../hooks/useAuth';

const NavigationBar = () => {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <Navbar bg="success" variant="dark" expand="lg" className="mb-4">
      <Container>
        <Navbar.Brand href="/">
          🌾 AgriLoop
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            {isAuthenticated ? (
              <>
                <Nav.Link href={user?.userType === 'farmer' ? '/farmer/dashboard' : '/creator/dashboard'}>
                  Dashboard
                </Nav.Link>
                <Nav.Link href="/profile">
                  Profile
                </Nav.Link>
                <Button variant="outline-light" size="sm" onClick={logout} className="ms-2">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link href="/login">Login</Nav.Link>
                <Nav.Link href="/register">Register</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;

import { Container } from 'react-bootstrap';

const Footer = () => {
  return (
    <footer className="bg-dark text-white mt-5 py-4">
      <Container>
        <div className="text-center">
          <p className="mb-1">&copy; 2025 AgriLoop. All rights reserved.</p>
          <p className="mb-0">
            Connecting farmers and creators for a sustainable future 🌱
          </p>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;

import { useState } from 'react';
import { Container, Row, Col, Card, Button, Nav } from 'react-bootstrap';
import MyListings from './MyListings';
import AddListing from './AddListing';
import Earnings from './Earnings';
import Impact from './Impact';

const FarmerDashboard = () => {
  const [activeTab, setActiveTab] = useState('listings');

  const renderContent = () => {
    switch (activeTab) {
      case 'listings':
        return <MyListings />;
      case 'add':
        return <AddListing onSuccess={() => setActiveTab('listings')} />;
      case 'earnings':
        return <Earnings />;
      case 'impact':
        return <Impact />;
      default:
        return <MyListings />;
    }
  };

  return (
    <Container className="py-4">
      <Row>
        <Col md={3}>
          <Card className="mb-4">
            <Card.Body>
              <h5 className="mb-3">Farmer Dashboard</h5>
              <Nav className="flex-column">
                <Nav.Link 
                  active={activeTab === 'listings'}
                  onClick={() => setActiveTab('listings')}
                  style={{ cursor: 'pointer' }}
                >
                  My Listings
                </Nav.Link>
                <Nav.Link 
                  active={activeTab === 'add'}
                  onClick={() => setActiveTab('add')}
                  style={{ cursor: 'pointer' }}
                >
                  Add New Listing
                </Nav.Link>
                <Nav.Link 
                  active={activeTab === 'earnings'}
                  onClick={() => setActiveTab('earnings')}
                  style={{ cursor: 'pointer' }}
                >
                  Earnings
                </Nav.Link>
                <Nav.Link 
                  active={activeTab === 'impact'}
                  onClick={() => setActiveTab('impact')}
                  style={{ cursor: 'pointer' }}
                >
                  Impact
                </Nav.Link>
              </Nav>
            </Card.Body>
          </Card>
        </Col>

        <Col md={9}>
          {renderContent()}
        </Col>
      </Row>
    </Container>
  );
};

export default FarmerDashboard;

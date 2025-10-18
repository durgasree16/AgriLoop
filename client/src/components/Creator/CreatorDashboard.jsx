import { useState } from 'react';
import { Container, Row, Col, Card, Nav } from 'react-bootstrap';
import BrowseMaterials from './BrowseMaterials';
import MyOrders from './MyOrders';
import Showcase from './Showcase';
import CreatorImpact from './CreatorImpact';

const CreatorDashboard = () => {
  const [activeTab, setActiveTab] = useState('browse');

  const renderContent = () => {
    switch (activeTab) {
      case 'browse':
        return <BrowseMaterials />;
      case 'orders':
        return <MyOrders />;
      case 'showcase':
        return <Showcase />;
      case 'impact':
        return <CreatorImpact />;
      default:
        return <BrowseMaterials />;
    }
  };

  return (
    <Container className="py-4">
      <Row>
        <Col md={3}>
          <Card className="mb-4">
            <Card.Body>
              <h5 className="mb-3">Creator Dashboard</h5>
              <Nav className="flex-column">
                <Nav.Link 
                  active={activeTab === 'browse'}
                  onClick={() => setActiveTab('browse')}
                  style={{ cursor: 'pointer' }}
                >
                  Browse Materials
                </Nav.Link>
                <Nav.Link 
                  active={activeTab === 'orders'}
                  onClick={() => setActiveTab('orders')}
                  style={{ cursor: 'pointer' }}
                >
                  My Orders
                </Nav.Link>
                <Nav.Link 
                  active={activeTab === 'showcase'}
                  onClick={() => setActiveTab('showcase')}
                  style={{ cursor: 'pointer' }}
                >
                  My Showcase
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

export default CreatorDashboard;

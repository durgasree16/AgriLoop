import { Card, Row, Col, ProgressBar } from 'react-bootstrap';

const CreatorImpact = () => {
  // Mock data - in real app, fetch from API
  const impactData = {
    materialsUsed: 320, // kg
    productsCreated: 45,
    wasteDiverted: 320, // kg
    co2Saved: 85, // kg
    monthlyGoal: 400 // kg
  };

  const goalProgress = (impactData.materialsUsed / impactData.monthlyGoal) * 100;

  return (
    <div>
      <h3 className="mb-4">My Impact</h3>

      <Row className="mb-4">
        <Col md={6} lg={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="mb-2" style={{ fontSize: '2rem' }}>📦</div>
              <h4 className="text-success">{impactData.materialsUsed} kg</h4>
              <p className="text-muted mb-0">Materials Used</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="mb-2" style={{ fontSize: '2rem' }}>✨</div>
              <h4 className="text-success">{impactData.productsCreated}</h4>
              <p className="text-muted mb-0">Products Created</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="mb-2" style={{ fontSize: '2rem' }}>♻️</div>
              <h4 className="text-success">{impactData.wasteDiverted} kg</h4>
              <p className="text-muted mb-0">Waste Diverted</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="mb-2" style={{ fontSize: '2rem' }}>🌍</div>
              <h4 className="text-success">{impactData.co2Saved} kg</h4>
              <p className="text-muted mb-0">CO₂ Saved</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="mb-4">
        <Card.Body>
          <h5 className="mb-3">Monthly Material Usage Goal</h5>
          <div className="mb-2">
            <strong>{impactData.materialsUsed} kg</strong> of <strong>{impactData.monthlyGoal} kg</strong> goal
          </div>
          <ProgressBar 
            now={goalProgress} 
            variant="success" 
            label={`${Math.round(goalProgress)}%`}
            style={{ height: '25px' }}
          />
          <p className="text-muted mt-2 mb-0">
            Keep creating! Every product made from waste helps build a circular economy.
          </p>
        </Card.Body>
      </Card>

      <Row>
        <Col md={6}>
          <Card>
            <Card.Body>
              <h5 className="mb-3">Environmental Benefits</h5>
              <ul className="mb-0">
                <li className="mb-2">Prevented {impactData.wasteDiverted}kg of agricultural waste from being burned</li>
                <li className="mb-2">Reduced air pollution and greenhouse gas emissions</li>
                <li className="mb-2">Created sustainable products from renewable materials</li>
                <li className="mb-0">Supported local farmers economically</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card>
            <Card.Body>
              <h5 className="mb-3">Your Contribution</h5>
              <p className="mb-2">
                By using agricultural waste in your creations, you're part of a circular economy 
                that benefits both the environment and rural communities.
              </p>
              <p className="mb-0">
                <strong>Keep showcasing your work!</strong> Your creations inspire others to 
                see the value in agricultural waste materials.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CreatorImpact;

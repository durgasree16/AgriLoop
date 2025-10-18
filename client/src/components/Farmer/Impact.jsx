import { Card, Row, Col, ProgressBar } from 'react-bootstrap';
import { useAuth } from '../../hooks/useAuth';

const Impact = () => {
  const { user } = useAuth();

  // Mock data - in real app, fetch from API
  const impactData = {
    wasteRecycled: 450, // kg
    co2Reduced: 120, // kg
    treesEquivalent: 6,
    earningsGenerated: user?.totalEarnings || 0,
    monthlyGoal: 500 // kg
  };

  const goalProgress = (impactData.wasteRecycled / impactData.monthlyGoal) * 100;

  return (
    <div>
      <h3 className="mb-4">Environmental Impact</h3>

      <Row className="mb-4">
        <Col md={6} lg={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="mb-2" style={{ fontSize: '2rem' }}>🌾</div>
              <h4 className="text-success">{impactData.wasteRecycled} kg</h4>
              <p className="text-muted mb-0">Waste Recycled</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="mb-2" style={{ fontSize: '2rem' }}>🌍</div>
              <h4 className="text-success">{impactData.co2Reduced} kg</h4>
              <p className="text-muted mb-0">CO₂ Reduced</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="mb-2" style={{ fontSize: '2rem' }}>🌳</div>
              <h4 className="text-success">{impactData.treesEquivalent}</h4>
              <p className="text-muted mb-0">Trees Equivalent</p>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6} lg={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="mb-2" style={{ fontSize: '2rem' }}>💰</div>
              <h4 className="text-success">₹{impactData.earningsGenerated}</h4>
              <p className="text-muted mb-0">Earnings Generated</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card>
        <Card.Body>
          <h5 className="mb-3">Monthly Goal Progress</h5>
          <div className="mb-2">
            <strong>{impactData.wasteRecycled} kg</strong> of <strong>{impactData.monthlyGoal} kg</strong> goal
          </div>
          <ProgressBar 
            now={goalProgress} 
            variant="success" 
            label={`${Math.round(goalProgress)}%`}
            style={{ height: '25px' }}
          />
          <p className="text-muted mt-2 mb-0">
            Keep up the great work! Every kilogram of waste recycled helps the environment.
          </p>
        </Card.Body>
      </Card>

      <Card className="mt-4">
        <Card.Body>
          <h5 className="mb-3">Impact Over Time</h5>
          <p className="text-muted">
            By recycling agricultural waste, you're helping reduce air pollution from burning, 
            enriching soil health, and providing valuable materials to creators. Your contribution 
            makes a real difference in building a circular economy!
          </p>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Impact;

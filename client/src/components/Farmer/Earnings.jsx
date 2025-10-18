import { useState, useEffect } from 'react';
import { Card, Table, Badge, Alert } from 'react-bootstrap';
import { ordersAPI } from '../../api/axios';
import { formatCurrency, formatDate, getStatusBadge } from '../../utils/helpers';
import Loader from '../shared/Loader';
import { useAuth } from '../../hooks/useAuth';

const Earnings = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getSales();
      setOrders(response.data);
    } catch (err) {
      setError('Failed to load earnings');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const completed = orders.filter(o => o.status === 'completed' && o.paymentStatus === 'paid');
    const pending = orders.filter(o => o.status !== 'completed' || o.paymentStatus !== 'paid');
    
    return {
      totalEarned: completed.reduce((sum, o) => sum + o.totalPrice, 0),
      pendingAmount: pending.reduce((sum, o) => sum + o.totalPrice, 0),
      completedOrders: completed.length,
      pendingOrders: pending.length
    };
  };

  if (loading) return <Loader />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  const totals = calculateTotals();

  return (
    <div>
      <h3 className="mb-4">Earnings & Sales</h3>

      <div className="row mb-4">
        <div className="col-md-3">
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted">Total Earned</h6>
              <h3 className="text-success">{formatCurrency(totals.totalEarned)}</h3>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted">Pending</h6>
              <h3 className="text-warning">{formatCurrency(totals.pendingAmount)}</h3>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted">Completed Orders</h6>
              <h3>{totals.completedOrders}</h3>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted">Pending Orders</h6>
              <h3>{totals.pendingOrders}</h3>
            </Card.Body>
          </Card>
        </div>
      </div>

      <Card>
        <Card.Body>
          <h5 className="mb-3">Sales History</h5>
          {orders.length === 0 ? (
            <p className="text-muted text-center py-4">No sales yet</p>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Material</th>
                  <th>Buyer</th>
                  <th>Quantity</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order._id}>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{order.listingId?.materialType || 'N/A'}</td>
                    <td>{order.creatorId?.fullName || 'N/A'}</td>
                    <td>{order.quantity} kg</td>
                    <td className="fw-bold">{formatCurrency(order.totalPrice)}</td>
                    <td>
                      <Badge bg={getStatusBadge(order.status)}>
                        {order.status}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={getStatusBadge(order.paymentStatus)}>
                        {order.paymentStatus}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default Earnings;

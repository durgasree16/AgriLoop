import { useState, useEffect } from 'react';
import { Card, Table, Badge, Button, Alert, Modal, Form } from 'react-bootstrap';
import { ordersAPI } from '../../api/axios';
import { formatCurrency, formatDate, getStatusBadge } from '../../utils/helpers';
import Loader from '../shared/Loader';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getMyOrders();
      setOrders(response.data);
    } catch (err) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const handleMarkAsPaid = async (orderId) => {
    if (!window.confirm('Mark this order as paid?')) return;

    try {
      await ordersAPI.markAsPaid(orderId);
      fetchOrders(); // Refresh orders
      alert('Order marked as paid successfully!');
    } catch (err) {
      alert('Failed to update payment status');
    }
  };

  const calculateTotals = () => {
    return {
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => o.status === 'pending').length,
      completedOrders: orders.filter(o => o.status === 'completed').length,
      totalSpent: orders.filter(o => o.paymentStatus === 'paid').reduce((sum, o) => sum + o.totalPrice, 0)
    };
  };

  if (loading) return <Loader />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  const totals = calculateTotals();

  return (
    <div>
      <h3 className="mb-4">My Orders</h3>

      {/* Stats */}
      <div className="row mb-4">
        <div className="col-md-3">
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted">Total Orders</h6>
              <h3>{totals.totalOrders}</h3>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted">Pending</h6>
              <h3 className="text-warning">{totals.pendingOrders}</h3>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted">Completed</h6>
              <h3 className="text-success">{totals.completedOrders}</h3>
            </Card.Body>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="text-center">
            <Card.Body>
              <h6 className="text-muted">Total Spent</h6>
              <h3 className="text-primary">{formatCurrency(totals.totalSpent)}</h3>
            </Card.Body>
          </Card>
        </div>
      </div>

      {/* Orders Table */}
      <Card>
        <Card.Body>
          {orders.length === 0 ? (
            <p className="text-muted text-center py-4">No orders yet</p>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Order Date</th>
                  <th>Material</th>
                  <th>Farmer</th>
                  <th>Quantity</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order._id}>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{order.listingId?.materialType || 'N/A'}</td>
                    <td>{order.farmerId?.fullName || 'N/A'}</td>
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
                    <td>
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => handleViewDetails(order)}
                        className="me-1"
                      >
                        View
                      </Button>
                      {order.paymentStatus === 'pending' && (
                        <Button 
                          variant="outline-success" 
                          size="sm"
                          onClick={() => handleMarkAsPaid(order._id)}
                        >
                          Pay
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Order Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Order Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder && (
            <div>
              <h5>{selectedOrder.listingId?.materialType}</h5>
              
              <hr />
              
              <div className="mb-3">
                <strong>Order ID:</strong><br />
                <small className="text-muted">{selectedOrder._id}</small>
              </div>

              <div className="mb-3">
                <strong>Farmer Details:</strong><br />
                Name: {selectedOrder.farmerId?.fullName}<br />
                Phone: {selectedOrder.farmerId?.phone}<br />
                Location: {selectedOrder.farmerId?.location}
              </div>

              <div className="mb-3">
                <strong>Order Details:</strong><br />
                Quantity: {selectedOrder.quantity} kg<br />
                Total Price: {formatCurrency(selectedOrder.totalPrice)}<br />
                {selectedOrder.pickupDate && (
                  <>Pickup Date: {formatDate(selectedOrder.pickupDate)}<br /></>
                )}
              </div>

              <div className="mb-3">
                <strong>Status:</strong><br />
                Order Status: <Badge bg={getStatusBadge(selectedOrder.status)}>{selectedOrder.status}</Badge><br />
                Payment Status: <Badge bg={getStatusBadge(selectedOrder.paymentStatus)}>{selectedOrder.paymentStatus}</Badge>
              </div>

              <div className="mb-0">
                <strong>Dates:</strong><br />
                Ordered: {formatDate(selectedOrder.createdAt)}<br />
                Last Updated: {formatDate(selectedOrder.updatedAt)}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MyOrders;

import { useState, useEffect } from 'react';
import { Card, Button, Row, Col, Badge, Form, Modal, Alert } from 'react-bootstrap';
import { listingsAPI, ordersAPI } from '../../api/axios';
import { formatCurrency, formatDate, getImageUrl, getStatusBadge } from '../../utils/helpers';
import Loader from '../shared/Loader';
import ChatBox from '../Chat/ChatBox';

const BrowseMaterials = () => {
  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    fetchListings();
  }, []);

  useEffect(() => {
    filterListings();
  }, [searchTerm, filterStatus, listings]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const response = await listingsAPI.getAll();
      setListings(response.data);
    } catch (err) {
      setError('Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  const filterListings = () => {
    let filtered = [...listings];

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(l => l.status === filterStatus);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(l =>
        l.materialType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredListings(filtered);
  };

  const handleOrderClick = (listing) => {
    setSelectedListing(listing);
    setOrderQuantity('');
    setPickupDate('');
    setOrderError('');
    setOrderSuccess(false);
    setShowOrderModal(true);
  };

  const handleChatClick = (listing) => {
    setSelectedListing(listing);
    setShowChatModal(true);
  };

  const handlePlaceOrder = async () => {
    setOrderError('');
    setOrderSuccess(false);

    if (!orderQuantity || orderQuantity <= 0) {
      setOrderError('Please enter a valid quantity');
      return;
    }

    if (parseFloat(orderQuantity) > selectedListing.quantity) {
      setOrderError('Quantity exceeds available amount');
      return;
    }

    try {
      await ordersAPI.create({
        listingId: selectedListing._id,
        quantity: parseFloat(orderQuantity),
        pickupDate: pickupDate || null
      });

      setOrderSuccess(true);
      setTimeout(() => {
        setShowOrderModal(false);
        fetchListings(); // Refresh listings
      }, 1500);
    } catch (err) {
      setOrderError(err.response?.data?.message || 'Failed to place order');
    }
  };

  if (loading) return <Loader />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <div>
      <h3 className="mb-4">Browse Materials</h3>

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={8}>
              <Form.Control
                type="text"
                placeholder="Search by material, location, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </Col>
            <Col md={4}>
              <Form.Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="booked">Booked</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Listings Grid */}
      {filteredListings.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-5">
            <p className="text-muted">No materials found matching your criteria.</p>
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {filteredListings.map(listing => (
            <Col md={6} lg={4} key={listing._id} className="mb-4">
              <Card className="h-100">
                {listing.imageUrl && (
                  <Card.Img 
                    variant="top" 
                    src={getImageUrl(listing.imageUrl)} 
                    style={{ height: '200px', objectFit: 'cover' }}
                  />
                )}
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="mb-0">{listing.materialType}</h5>
                    <Badge bg={getStatusBadge(listing.status)}>
                      {listing.status}
                    </Badge>
                  </div>
                  
                  <p className="text-muted mb-2">
                    <strong>{listing.quantity} kg</strong> | {listing.condition}
                  </p>
                  
                  <h4 className="text-success mb-2">
                    {formatCurrency(listing.price)}/kg
                  </h4>
                  
                  <p className="small mb-2">
                    📍 {listing.location}
                  </p>
                  
                  <p className="small text-muted mb-3">
                    {listing.description}
                  </p>
                  
                  <p className="small text-muted mb-3">
                    Listed by: <strong>{listing.farmerId?.fullName || 'Unknown'}</strong>
                    <br />
                    Posted: {formatDate(listing.createdAt)}
                  </p>

                  <div className="mt-auto">
                    {listing.status === 'available' ? (
                      <div className="d-flex gap-2">
                        <Button 
                          variant="success" 
                          size="sm"
                          className="flex-grow-1"
                          onClick={() => handleOrderClick(listing)}
                        >
                          Order Now
                        </Button>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => handleChatClick(listing)}
                        >
                          Chat
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        variant="secondary" 
                        size="sm"
                        className="w-100"
                        disabled
                      >
                        Not Available
                      </Button>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Order Modal */}
      <Modal show={showOrderModal} onHide={() => setShowOrderModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Place Order</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedListing && (
            <>
              <h5>{selectedListing.materialType}</h5>
              <p className="text-muted">
                Available: {selectedListing.quantity} kg | 
                Price: {formatCurrency(selectedListing.price)}/kg
              </p>

              {orderError && <Alert variant="danger">{orderError}</Alert>}
              {orderSuccess && <Alert variant="success">Order placed successfully!</Alert>}

              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Quantity (kg)</Form.Label>
                  <Form.Control
                    type="number"
                    value={orderQuantity}
                    onChange={(e) => setOrderQuantity(e.target.value)}
                    min="1"
                    max={selectedListing.quantity}
                    step="0.1"
                    placeholder="Enter quantity"
                  />
                  <Form.Text className="text-muted">
                    Max: {selectedListing.quantity} kg
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Pickup Date (Optional)</Form.Label>
                  <Form.Control
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </Form.Group>

                {orderQuantity && (
                  <div className="p-3 bg-light rounded">
                    <h6>Order Summary</h6>
                    <p className="mb-1">Quantity: {orderQuantity} kg</p>
                    <p className="mb-0">
                      <strong>Total: {formatCurrency(orderQuantity * selectedListing.price)}</strong>
                    </p>
                  </div>
                )}
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowOrderModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="success" 
            onClick={handlePlaceOrder}
            disabled={orderSuccess}
          >
            Place Order
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Chat Modal */}
      <Modal 
        show={showChatModal} 
        onHide={() => setShowChatModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Chat with {selectedListing?.farmerId?.fullName || 'Farmer'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedListing && (
            <ChatBox 
              listingId={selectedListing._id}
              receiverId={selectedListing.farmerId?._id}
            />
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default BrowseMaterials;

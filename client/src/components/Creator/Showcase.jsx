import { useState, useEffect } from 'react';
import { Card, Button, Row, Col, Modal, Form, Alert, Badge } from 'react-bootstrap';
import { showcaseAPI } from '../../api/axios';
import { getImageUrl, formatDate } from '../../utils/helpers';
import Loader from '../shared/Loader';

const Showcase = () => {
  const [showcaseItems, setShowcaseItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    materialsUsed: '',
    image: null
  });
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    fetchShowcaseItems();
  }, []);

  const fetchShowcaseItems = async () => {
    try {
      setLoading(true);
      const response = await showcaseAPI.getMyShowcase();
      setShowcaseItems(response.data);
    } catch (err) {
      setError('Failed to load showcase items');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    if (e.target.name === 'image') {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('materialsUsed', formData.materialsUsed);
      if (formData.image) {
        data.append('image', formData.image);
      }

      await showcaseAPI.create(data);
      setSubmitSuccess(true);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        materialsUsed: '',
        image: null
      });

      setTimeout(() => {
        setShowAddModal(false);
        fetchShowcaseItems();
      }, 1500);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to add showcase item');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this showcase item?')) {
      return;
    }

    try {
      await showcaseAPI.delete(id);
      setShowcaseItems(showcaseItems.filter(item => item._id !== id));
    } catch (err) {
      alert('Failed to delete showcase item');
    }
  };

  const handleLike = async (id) => {
    try {
      await showcaseAPI.like(id);
      fetchShowcaseItems();
    } catch (err) {
      console.error('Failed to like item');
    }
  };

  if (loading) return <Loader />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>My Showcase</h3>
        <Button variant="success" onClick={() => setShowAddModal(true)}>
          + Add Creation
        </Button>
      </div>

      {showcaseItems.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-5">
            <p className="text-muted mb-3">You haven't added any showcase items yet.</p>
            <Button variant="success" onClick={() => setShowAddModal(true)}>
              Showcase Your First Creation
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {showcaseItems.map(item => (
            <Col md={6} lg={4} key={item._id} className="mb-4">
              <Card className="h-100">
                {item.imageUrl && (
                  <Card.Img 
                    variant="top" 
                    src={getImageUrl(item.imageUrl)} 
                    style={{ height: '250px', objectFit: 'cover' }}
                  />
                )}
                <Card.Body className="d-flex flex-column">
                  <h5 className="mb-2">{item.title}</h5>
                  
                  <p className="text-muted small mb-2">
                    {item.description}
                  </p>
                  
                  <p className="small mb-2">
                    <strong>Materials Used:</strong><br />
                    {item.materialsUsed}
                  </p>
                  
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <small className="text-muted">
                      {formatDate(item.createdAt)}
                    </small>
                    <Badge bg="light" text="dark">
                      ❤️ {item.likesCount || 0} likes
                    </Badge>
                  </div>

                  <div className="mt-auto d-flex gap-2">
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleDelete(item._id)}
                    >
                      Delete
                    </Button>
                    <Button 
                      variant="outline-primary" 
                      size="sm"
                      onClick={() => handleLike(item._id)}
                    >
                      ❤️ Like
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Add Showcase Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Add to Showcase</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {submitError && <Alert variant="danger">{submitError}</Alert>}
          {submitSuccess && <Alert variant="success">Showcase item added successfully!</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Name of your creation"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your creation and its purpose"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Materials Used</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="materialsUsed"
                value={formData.materialsUsed}
                onChange={handleChange}
                placeholder="What agricultural waste materials did you use?"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Image</Form.Label>
              <Form.Control
                type="file"
                name="image"
                onChange={handleChange}
                accept="image/*"
              />
              <Form.Text className="text-muted">
                Upload a clear image of your creation
              </Form.Text>
            </Form.Group>

            <Button 
              variant="success" 
              type="submit" 
              className="w-100"
              disabled={submitSuccess}
            >
              {submitSuccess ? 'Added!' : 'Add to Showcase'}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Showcase;

import { useState } from 'react';
import { Card, Form, Button, Row, Col, Alert } from 'react-bootstrap';
import { listingsAPI } from '../../api/axios';
import { MATERIAL_TYPES, CONDITION_TYPES } from '../../utils/helpers';

const AddListing = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    materialType: '',
    quantity: '',
    condition: 'raw',
    price: '',
    description: '',
    location: '',
    image: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    if (e.target.name === 'image') {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const data = new FormData();
      data.append('materialType', formData.materialType);
      data.append('quantity', formData.quantity);
      data.append('condition', formData.condition);
      data.append('price', formData.price);
      data.append('description', formData.description);
      data.append('location', formData.location);
      if (formData.image) {
        data.append('image', formData.image);
      }

      await listingsAPI.create(data);
      setSuccess(true);
      
      // Reset form
      setFormData({
        materialType: '',
        quantity: '',
        condition: 'raw',
        price: '',
        description: '',
        location: '',
        image: null
      });

      if (onSuccess) {
        setTimeout(() => onSuccess(), 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <Card.Body>
        <h3 className="mb-4">Add New Listing</h3>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">Listing created successfully!</Alert>}

        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Material Type</Form.Label>
                <Form.Select
                  name="materialType"
                  value={formData.materialType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select material type</option>
                  {MATERIAL_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Quantity (kg)</Form.Label>
                <Form.Control
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                  min="1"
                  step="0.1"
                  placeholder="Enter quantity in kg"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Condition</Form.Label>
                <Form.Select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  required
                >
                  {CONDITION_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Price per kg (₹)</Form.Label>
                <Form.Control
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.1"
                  placeholder="Enter price per kg"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Location</Form.Label>
            <Form.Control
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              placeholder="City, State"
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
              placeholder="Describe the material condition, storage, etc."
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Image</Form.Label>
            <Form.Control
              type="file"
              name="image"
              onChange={handleChange}
              accept="image/*"
            />
            <Form.Text className="text-muted">
              Upload a clear image of the material (optional)
            </Form.Text>
          </Form.Group>

          <Button 
            variant="success" 
            type="submit" 
            className="w-100"
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Listing'}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default AddListing;

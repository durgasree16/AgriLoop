// import { useState, useEffect } from 'react';
// import { Card, Button, Row, Col, Badge, Alert } from 'react-bootstrap';
// import { listingsAPI } from '../../api/axios';
// import { formatCurrency, formatDate, getImageUrl, getStatusBadge } from '../../utils/helpers';
// import Loader from '../shared/Loader';

// const MyListings = () => {
//   const [listings, setListings] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     fetchListings();
//   }, []);

//   const fetchListings = async () => {
//     try {
//       setLoading(true);
//       const response = await listingsAPI.getMyListings();
//       setListings(response.data);
//     } catch (err) {
//       setError('Failed to load listings');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this listing?')) {
//       return;
//     }

//     try {
//       await listingsAPI.delete(id);
//       setListings(listings.filter(l => l._id !== id));
//     } catch (err) {
//       alert('Failed to delete listing');
//     }
//   };

//   if (loading) return <Loader />;
//   if (error) return <Alert variant="danger">{error}</Alert>;

//   return (
//     <div>
//       <div className="d-flex justify-content-between align-items-center mb-4">
//         <h3>My Listings</h3>
//         <Button variant="success" href="#add">
//           + Add New Listing
//         </Button>
//       </div>

//       {listings.length === 0 ? (
//         <Card>
//           <Card.Body className="text-center py-5">
//             <p className="text-muted mb-3">You haven't created any listings yet.</p>
//             <Button variant="success" href="#add">
//               Create Your First Listing
//             </Button>
//           </Card.Body>
//         </Card>
//       ) : (
//         <Row>
//           {listings.map(listing => (
//             <Col md={6} lg={4} key={listing._id} className="mb-4">
//               <Card>
//                 {listing.imageUrl && (
//                   <Card.Img 
//                     variant="top" 
//                     src={getImageUrl(listing.imageUrl)} 
//                     style={{ height: '200px', objectFit: 'cover' }}
//                   />
//                 )}
//                 <Card.Body>
//                   <div className="d-flex justify-content-between align-items-start mb-2">
//                     <h5 className="mb-0">{listing.materialType}</h5>
//                     <Badge bg={getStatusBadge(listing.status)}>
//                       {listing.status}
//                     </Badge>
//                   </div>
                  
//                   <p className="text-muted mb-2">
//                     {listing.quantity} kg | {listing.condition}
//                   </p>
                  
//                   <h4 className="text-success mb-2">
//                     {formatCurrency(listing.price)}/kg
//                   </h4>
                  
//                   <p className="small text-muted mb-3">
//                     {listing.description}
//                   </p>
                  
//                   <p className="small text-muted mb-3">
//                     Posted: {formatDate(listing.createdAt)}
//                   </p>

//                   <div className="d-flex gap-2">
//                     <Button 
//                       variant="outline-danger" 
//                       size="sm"
//                       onClick={() => handleDelete(listing._id)}
//                     >
//                       Delete
//                     </Button>
//                   </div>
//                 </Card.Body>
//               </Card>
//             </Col>
//           ))}
//         </Row>
//       )}
//     </div>
//   );
// };

// export default MyListings;
import { useState, useEffect } from "react";
import { Card, Button, Row, Col, Badge, Alert } from "react-bootstrap";
import { listingsAPI } from "../../api/axios";
import { formatCurrency, formatDate, getImageUrl, getStatusBadge } from "../../utils/helpers";
import Loader from "../shared/Loader";

const MyListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const response = await listingsAPI.getMyListings();
      setListings(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load listings");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;

    try {
      await listingsAPI.delete(id);
      setListings((prev) => prev.filter((l) => l._id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete listing");
    }
  };

  if (loading) return <Loader />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>My Listings</h3>
        <Button variant="success" href="#add">
          + Add New Listing
        </Button>
      </div>

      {listings.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-5">
            <p className="text-muted mb-3">You haven't created any listings yet.</p>
            <Button variant="success" href="#add">
              Create Your First Listing
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {listings.map((listing) => (
            <Col md={6} lg={4} key={listing._id} className="mb-4">
              <Card>
                {listing.imageUrl && (
                  <Card.Img
                    variant="top"
                    src={getImageUrl(listing.imageUrl)}
                    style={{ height: "200px", objectFit: "cover" }}
                  />
                )}
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="mb-0">{listing.materialType}</h5>
                    <Badge bg={getStatusBadge(listing.status)}>
                      {listing.status}
                    </Badge>
                  </div>

                  <p className="text-muted mb-2">
                    {listing.quantity} kg | {listing.condition}
                  </p>

                  <h4 className="text-success mb-2">
                    {formatCurrency(listing.price)}/kg
                  </h4>

                  <p className="small text-muted mb-3">{listing.description}</p>

                  <p className="small text-muted mb-3">
                    Posted: {formatDate(listing.createdAt)}
                  </p>

                  <div className="d-flex gap-2">
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleDelete(listing._id)}
                    >
                      Delete
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};

export default MyListings;

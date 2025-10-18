import { Spinner } from 'react-bootstrap';

const Loader = ({ size = 'md', text = 'Loading...' }) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <Spinner 
        animation="border" 
        variant="success" 
        size={size}
      />
      {text && <p className="mt-3 text-muted">{text}</p>}
    </div>
  );
};

export default Loader;

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import NavigationBar from './components/shared/Navbar';
import Footer from './components/shared/Footer';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import FarmerDashboard from './components/Farmer/FarmerDashboard';
import CreatorDashboard from './components/Creator/CreatorDashboard';
import Loader from './components/shared/Loader';

// Protected Route Component
const ProtectedRoute = ({ children, userType }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (userType && user.userType !== userType) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Home Route - Redirect based on user type
const Home = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.userType === 'farmer') {
    return <Navigate to="/farmer/dashboard" replace />;
  } else if (user.userType === 'creator') {
    return <Navigate to="/creator/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
};

function AppContent() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <NavigationBar />
      <main className="flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route 
            path="/farmer/dashboard" 
            element={
              <ProtectedRoute userType="farmer">
                <FarmerDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/creator/dashboard" 
            element={
              <ProtectedRoute userType="creator">
                <CreatorDashboard />
              </ProtectedRoute>
            } 
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;

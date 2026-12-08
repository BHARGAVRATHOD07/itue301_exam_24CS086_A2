import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? '/my-appointments' : '/'} className="brand-link">
          <span className="brand-icon">+</span> MediSlot
        </Link>
      </div>

      <div className="navbar-links">
        {!token ? (
          <Link to="/" className="nav-link">Login</Link>
        ) : (
          <>
            <Link to="/book" className="nav-link">Book Appointment</Link>
            <Link to="/my-appointments" className="nav-link">My Appointments</Link>
            {role === 'doctor' && (
              <Link to="/doctor" className="nav-link">Doctor Panel</Link>
            )}
            <span className="nav-user">{user?.name} ({role})</span>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DoctorPanel = () => {
  const { role } = useAuth();

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>Doctor Panel</h2>
        <p className="page-subtitle">
          Manage patient consultation statuses and clinic availability.
        </p>
        <div className="doctor-placeholder">
          <p>
            Status updates placeholder: Move appointments through{' '}
            <code>booked → checked-in → in-consultation → completed</code>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DoctorPanel;

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE}/doctors`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load doctors');
        }
        setDoctors(data.doctors || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const handleToggleAvailability = async (doctorId) => {
    setTogglingId(doctorId);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update availability');
      }
      setDoctors((prev) =>
        prev.map((doc) => (doc._id === doctorId ? data.doctor : doc))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <h2>Doctor Panel</h2>
        <p className="subtitle">Manage clinic doctor availability and consultation status.</p>

        {error && <div className="alert alert-error">{error}</div>}
        {loading ? (
          <p className="loading-text">Loading doctors...</p>
        ) : doctors.length === 0 ? (
          <p className="empty-text">No doctors found in the database.</p>
        ) : (
          <div className="appointments-grid" style={{ marginTop: '1rem' }}>
            {doctors.map((doc) => (
              <div key={doc._id} className="appointment-card">
                <div className="card-header">
                  <strong>{doc.name}</strong>
                  <span
                    className={`status-badge ${
                      doc.isAvailable ? 'status-completed' : 'status-cancelled'
                    }`}
                  >
                    {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <p className="card-meta">{doc.specialization}</p>
                <p className="card-meta">Consultation Fee: ₹{doc.consultationFee}</p>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ marginTop: '0.75rem' }}
                  disabled={togglingId === doc._id}
                  onClick={() => handleToggleAvailability(doc._id)}
                >
                  {togglingId === doc._id
                    ? 'Updating...'
                    : doc.isAvailable
                    ? 'Mark Unavailable'
                    : 'Mark Available'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

export default function DoctorPanel() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [myDoctor, setMyDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toggling, setToggling] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const [docRes, apptRes] = await Promise.all([
          fetch(`${API_BASE}/doctors`),
          fetch(`${API_BASE}/appointments/doctor`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/login');
          return;
        }

        const docData = await docRes.json();
        const apptData = await apptRes.json();

        if (!docRes.ok) throw new Error(docData.message || 'Failed to load doctor profile');
        if (!apptRes.ok) throw new Error(apptData.message || 'Failed to load appointments');

        const docs = docData.doctors || [];
        const matched = docs.find((d) => d.name === user?.name) || docs[0] || null;
        setMyDoctor(matched);

        const allAppts = apptData.appointments || [];
        const filteredAppts = matched
          ? allAppts.filter((a) => a.doctorId?._id === matched._id)
          : allAppts;
        setAppointments(filteredAppts);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token, user, logout, navigate]);

  const handleToggleAvailability = async () => {
    if (!myDoctor) return;
    setToggling(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/doctors/${myDoctor._id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update availability');
      setMyDoctor(data.doctor);
    } catch (err) {
      setError(err.message);
    } finally {
      setToggling(false);
    }
  };

  const handleAdvanceStatus = async (apptId, currentStatus) => {
    const nextStatus = NEXT_STATUS[currentStatus];
    if (!nextStatus) return;
    setUpdatingId(apptId);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/appointments/${apptId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        logout();
        navigate('/login');
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update status');
      setAppointments((prev) =>
        prev.map((a) => (a._id === apptId ? { ...a, status: data.appointment.status } : a))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <h2>Doctor Panel</h2>
        <p className="subtitle">Manage your availability and patient appointments.</p>

        {error && <div className="alert alert-error">{error}</div>}
        {loading ? (
          <p className="loading-text">Loading doctor panel...</p>
        ) : (
          <>
            {myDoctor && (
              <div className="appointment-card" style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
                <div className="card-header">
                  <strong>{myDoctor.name}</strong>
                  <span
                    className={`status-badge ${
                      myDoctor.isAvailable ? 'status-completed' : 'status-cancelled'
                    }`}
                  >
                    {myDoctor.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <p className="card-meta">{myDoctor.specialization} • Consultation Fee: ₹{myDoctor.consultationFee}</p>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ marginTop: '0.75rem' }}
                  disabled={toggling}
                  onClick={handleToggleAvailability}
                >
                  {toggling
                    ? 'Updating...'
                    : myDoctor.isAvailable
                    ? 'Mark Myself Unavailable'
                    : 'Mark Myself Available'}
                </button>
              </div>
            )}

            <h3 style={{ marginBottom: '0.75rem', color: 'var(--primary)' }}>
              Scheduled Patient Appointments ({appointments.length})
            </h3>
            {appointments.length === 0 ? (
              <p className="empty-text">No appointments scheduled for you yet.</p>
            ) : (
              <div className="appointments-grid">
                {appointments.map((appt) => {
                  const next = NEXT_STATUS[appt.status];
                  return (
                    <div key={appt._id} className="appointment-card">
                      <div className="card-header">
                        <strong>{appt.appointmentNo}</strong>
                        <span className={`status-badge status-${appt.status}`}>
                          {appt.status}
                        </span>
                      </div>
                      <p className="card-meta">
                        <strong>Patient:</strong> {appt.patientId?.name || 'N/A'} ({appt.patientId?.phone || 'N/A'})
                      </p>
                      <p className="card-meta">
                        <strong>Date & Time:</strong> {formatDate(appt.date)} at {appt.timeSlot}
                      </p>
                      <p className="card-meta">
                        <strong>Visit:</strong> {appt.visitType === 'video' ? 'VIDEO' : 'In-Person'} • <strong>Fee:</strong> ₹{appt.fee}
                      </p>
                      {next && (
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ marginTop: '0.75rem' }}
                          disabled={updatingId === appt._id}
                          onClick={() => handleAdvanceStatus(appt._id, appt.status)}
                        >
                          {updatingId === appt._id ? 'Updating...' : `Mark as ${next}`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

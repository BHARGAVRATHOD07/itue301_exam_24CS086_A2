const STATUS_COLORS = {
  booked: { bg: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { bg: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { bg: '#ffedd5', color: '#c2410c' },
  completed: { bg: '#dcfce7', color: '#15803d' },
  cancelled: { bg: '#f3f4f6', color: '#4b5563' },
};

const formatDateDDMMYYYY = (dateValue) => {
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;

  return (
    <div className="appointment-card">
      <div className="card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </div>
        <span
          className="status-pill"
          style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.color }}
        >
          {status}
        </span>
      </div>

      <div className="card-body">
        <h3 className="doctor-name">{doctorName}</h3>
        <div className="card-details">
          <span><strong>Date:</strong> {formatDateDDMMYYYY(date)}</span>
          <span><strong>Time:</strong> {timeSlot}</span>
          <span><strong>Visit:</strong> {visitType}</span>
          <span><strong>Fee:</strong> ₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;

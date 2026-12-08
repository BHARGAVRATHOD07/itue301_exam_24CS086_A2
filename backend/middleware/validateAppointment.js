const mongoose = require('mongoose');

const ALLOWED_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'Valid doctorId is required' });
  }

  if (!date) {
    return res.status(400).json({ success: false, message: 'Appointment date is required' });
  }

  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) {
    return res.status(400).json({ success: false, message: 'Invalid date format' });
  }

  // Compare at UTC midnight so today's date is allowed and past dates are rejected
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);
  const appointmentDateUtc = new Date(parsedDate);
  appointmentDateUtc.setUTCHours(0, 0, 0, 0);

  if (appointmentDateUtc < todayUtc) {
    return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past' });
  }

  if (!timeSlot || !ALLOWED_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${ALLOWED_SLOTS.join(', ')}`,
    });
  }

  const resolvedVisitType = visitType || 'in-person';
  if (!ALLOWED_VISIT_TYPES.includes(resolvedVisitType)) {
    return res.status(400).json({
      success: false,
      message: 'visitType must be in-person or video',
    });
  }

  next();
};

module.exports = validateAppointment;

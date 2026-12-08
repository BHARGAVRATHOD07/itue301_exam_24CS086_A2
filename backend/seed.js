require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');
const Appointment = require('./models/Appointment');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  const doctorCount = await Doctor.countDocuments();
  if (doctorCount === 0) {
    await Doctor.insertMany([
      {
        name: 'Dr. Aarav Patel',
        specialization: 'Cardiology',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Meera Shah',
        specialization: 'Dermatology',
        consultationFee: 400,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Desai',
        specialization: 'Orthopedics',
        consultationFee: 600,
        isAvailable: false,
      },
      {
        name: 'Dr. Priya Nair',
        specialization: 'General Medicine',
        consultationFee: 300,
        isAvailable: true,
      },
    ]);
    console.log('Seeded 4 doctors (1 unavailable)');
  } else {
    console.log(`Doctors already seeded (${doctorCount} found)`);
  }

  const doctorEmail = 'doctor@medislot.com';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Aarav Patel',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('Seeded doctor user: doctor@medislot.com / Doctor@123');
  } else {
    console.log('Doctor user already exists');
  }

  const patientEmail = 'patient@medislot.com';
  let patientUser = await User.findOne({ email: patientEmail });
  if (!patientUser) {
    const hashedPassword = await bcrypt.hash('Patient@123', 10);
    patientUser = await User.create({
      name: 'Bhargav Rathod',
      email: patientEmail,
      password: hashedPassword,
      phone: '9876543211',
      role: 'patient',
    });
    console.log('Seeded patient user: patient@medislot.com / Patient@123');
  } else {
    console.log('Patient user already exists');
  }

  const existingAppts = await Appointment.countDocuments({ patientId: patientUser._id });
  if (existingAppts === 0) {
    const doctors = await Doctor.find({ isAvailable: true }).sort({ name: 1 });
    if (doctors.length > 0) {
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setUTCDate(today.getUTCDate() + 1);
      const dayAfter = new Date(today);
      dayAfter.setUTCDate(today.getUTCDate() + 2);

      const d0 = doctors[0];
      const d1 = doctors[1] || doctors[0];

      await Appointment.insertMany([
        {
          appointmentNo: `MS${Date.now()}101`,
          patientId: patientUser._id,
          doctorId: d0._id,
          date: tomorrow,
          timeSlot: '09:30',
          visitType: 'in-person',
          fee: d0.consultationFee,
          status: 'booked',
        },
        {
          appointmentNo: `MS${Date.now()}102`,
          patientId: patientUser._id,
          doctorId: d1._id,
          date: dayAfter,
          timeSlot: '10:30',
          visitType: 'video',
          fee: Math.round(d1.consultationFee * 0.8),
          status: 'booked',
        },
        {
          appointmentNo: `MS${Date.now()}103`,
          patientId: patientUser._id,
          doctorId: d0._id,
          date: today,
          timeSlot: '11:00',
          visitType: 'in-person',
          fee: d0.consultationFee,
          status: 'checked-in',
        },
        {
          appointmentNo: `MS${Date.now()}104`,
          patientId: patientUser._id,
          doctorId: d1._id,
          date: today,
          timeSlot: '12:00',
          visitType: 'video',
          fee: Math.round(d1.consultationFee * 0.8),
          status: 'completed',
        },
      ]);
      console.log('Seeded 4 dummy appointments for patient@medislot.com');
    }
  } else {
    console.log(`Patient appointments already seeded (${existingAppts} found)`);
  }

  await mongoose.disconnect();
  console.log('Seeding complete');
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});

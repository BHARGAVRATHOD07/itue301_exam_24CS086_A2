require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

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

  await mongoose.disconnect();
  console.log('Seeding complete');
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});

import { prisma } from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('Clearing database...');
  await prisma.workoutLog.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.class.deleteMany({});
  await prisma.trainer.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding roles and users...');
  
  // Hashed Passwords
  const adminPassword = await bcrypt.hash('admin123', 10);
  const janePassword = await bcrypt.hash('jane123', 10);
  const johnPassword = await bcrypt.hash('john123', 10);
  const bobPassword = await bcrypt.hash('bob123', 10);

  // Users
  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@pulsefit.com',
      password: adminPassword,
      role: 'ADMIN',
      membershipType: 'NONE',
      membershipStatus: 'ACTIVE',
    },
  });

  const jane = await prisma.user.create({
    data: {
      name: 'Jane Doe',
      email: 'jane@gmail.com',
      password: janePassword,
      role: 'MEMBER',
      membershipType: 'VIP',
      membershipStatus: 'ACTIVE',
    },
  });

  const john = await prisma.user.create({
    data: {
      name: 'John Smith',
      email: 'john@gmail.com',
      password: johnPassword,
      role: 'MEMBER',
      membershipType: 'STANDARD',
      membershipStatus: 'ACTIVE',
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: 'Bob Johnson',
      email: 'bob@gmail.com',
      password: bobPassword,
      role: 'MEMBER',
      membershipType: 'ELITE',
      membershipStatus: 'SUSPENDED',
    },
  });

  console.log('Seeding trainers...');
  const alex = await prisma.trainer.create({
    data: {
      name: 'Alex Mercer',
      specialization: 'Strength & Conditioning',
      bio: 'Former competitive bodybuilder with 10+ years experience helping clients build muscle and gain strength safely.',
      image: 'alex',
      rating: 4.9,
    },
  });

  const sarah = await prisma.trainer.create({
    data: {
      name: 'Sarah Jenkins',
      specialization: 'Yoga & Mindfulness',
      bio: 'Certified Vinyasa and Yin Yoga instructor dedicated to aligning physical strength with mental clarity.',
      image: 'sarah',
      rating: 4.8,
    },
  });

  const marcus = await prisma.trainer.create({
    data: {
      name: 'Marcus Aurelius',
      specialization: 'HIIT & Cardio',
      bio: 'High energy instructor who will push you to your limits and help you burn fat and build endurance.',
      image: 'marcus',
      rating: 5.0,
    },
  });

  const elena = await prisma.trainer.create({
    data: {
      name: 'Elena Rostova',
      specialization: 'Pilates & Flexibility',
      bio: 'Focuses on core stability, postural alignment, and graceful movement for all fitness levels.',
      image: 'elena',
      rating: 4.7,
    },
  });

  console.log('Seeding classes...');
  const hiitBlast = await prisma.class.create({
    data: {
      name: 'HIIT Blast',
      description: 'A high-intensity interval training session designed to torch calories and build stamina.',
      duration: 45,
      time: 'Monday 08:00 AM',
      trainerId: marcus.id,
      capacity: 15,
    },
  });

  const powerYoga = await prisma.class.create({
    data: {
      name: 'Power Yoga',
      description: 'Dynamic Vinyasa flow designed to build heat, sweat out toxins, and improve flexibility.',
      duration: 60,
      time: 'Tuesday 09:00 AM',
      trainerId: sarah.id,
      capacity: 20,
    },
  });

  const strengthMechanics = await prisma.class.create({
    data: {
      name: 'Strength Mechanics',
      description: 'Focus on compound lifting forms (Squats, Deadlifts, Bench Press) to optimize muscle hypertrophy.',
      duration: 75,
      time: 'Wednesday 06:00 PM',
      trainerId: alex.id,
      capacity: 12,
    },
  });

  const cardioShred = await prisma.class.create({
    data: {
      name: 'Cardio Shred',
      description: 'Endurance focused treadmill and row circuits that push your cardiovascular capacity.',
      duration: 45,
      time: 'Thursday 08:00 AM',
      trainerId: marcus.id,
      capacity: 15,
    },
  });

  const vinyasaFlow = await prisma.class.create({
    data: {
      name: 'Vinyasa Flow',
      description: 'Slow-paced meditative movements connecting breath to motion for relaxation and focus.',
      duration: 60,
      time: 'Friday 10:00 AM',
      trainerId: sarah.id,
      capacity: 20,
    },
  });

  const corePilates = await prisma.class.create({
    data: {
      name: 'Core Pilates',
      description: 'Intense focus on the transverse abdominis, glutes, and lower back alignment.',
      duration: 50,
      time: 'Saturday 09:00 AM',
      trainerId: elena.id,
      capacity: 18,
    },
  });

  console.log('Seeding bookings...');
  await prisma.booking.create({
    data: {
      userId: jane.id,
      classId: powerYoga.id,
      status: 'CONFIRMED',
    },
  });

  await prisma.booking.create({
    data: {
      userId: john.id,
      classId: hiitBlast.id,
      status: 'CONFIRMED',
    },
  });

  console.log('Seeding workout logs...');
  // Jane's logs (last few days)
  await prisma.workoutLog.create({
    data: {
      userId: jane.id,
      date: '2026-05-22',
      duration: 60,
      caloriesBurned: 450,
      exercises: JSON.stringify([
        { name: 'Yoga Vinyasa', sets: 1, reps: 60, weight: 0 }
      ]),
    },
  });

  await prisma.workoutLog.create({
    data: {
      userId: jane.id,
      date: '2026-05-24',
      duration: 45,
      caloriesBurned: 520,
      exercises: JSON.stringify([
        { name: 'HIIT Blast', sets: 4, reps: 15, weight: 0 }
      ]),
    },
  });

  // John's logs
  await prisma.workoutLog.create({
    data: {
      userId: john.id,
      date: '2026-05-23',
      duration: 75,
      caloriesBurned: 680,
      exercises: JSON.stringify([
        { name: 'Barbell Squats', sets: 4, reps: 8, weight: 100 },
        { name: 'Bench Press', sets: 4, reps: 10, weight: 80 },
        { name: 'Deadlifts', sets: 3, reps: 5, weight: 120 }
      ]),
    },
  });

  console.log('Database successfully seeded!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

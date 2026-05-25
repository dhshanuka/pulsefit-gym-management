import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionOrThrow } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionOrThrow(req);

    // 1. Fresh user details
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        membershipType: true,
        membershipStatus: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // 2. Fetch member's confirmed bookings
    const bookings = await prisma.booking.findMany({
      where: { userId: session.userId, status: 'CONFIRMED' },
      include: {
        class: {
          include: {
            trainer: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const activeClasses = bookings.map((b) => ({
      bookingId: b.id,
      classId: b.class.id,
      name: b.class.name,
      description: b.class.description,
      duration: b.class.duration,
      time: b.class.time,
      trainerName: b.class.trainer.name,
      trainerSpec: b.class.trainer.specialization,
    }));

    // 3. Fetch workout logs & totals
    const workoutLogs = await prisma.workoutLog.findMany({
      where: { userId: session.userId },
      orderBy: { date: 'desc' },
    });

    const totalSessions = workoutLogs.length;
    const totalDuration = workoutLogs.reduce((acc, curr) => acc + curr.duration, 0);
    const totalCalories = workoutLogs.reduce((acc, curr) => acc + curr.caloriesBurned, 0);

    // 4. Weekly targets
    // Standard -> target 3 workouts/week, Elite -> 4, VIP -> 5, NONE -> 0
    let targetWorkouts = 0;
    if (user.membershipType === 'STANDARD') targetWorkouts = 3;
    else if (user.membershipType === 'ELITE') targetWorkouts = 4;
    else if (user.membershipType === 'VIP') targetWorkouts = 5;

    // Filter logs of the current week (Sunday to Saturday)
    // For demo purposes, we will count logs in the last 7 days as this week's logs.
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const completedWorkoutsThisWeek = workoutLogs.filter((log) => {
      const logDate = new Date(log.date);
      return logDate >= oneWeekAgo;
    }).length;

    const workoutProgressPercent = targetWorkouts > 0 
      ? Math.min(Math.round((completedWorkoutsThisWeek / targetWorkouts) * 100), 100) 
      : 0;

    return NextResponse.json({
      profile: user,
      activeClasses,
      workoutStats: {
        totalSessions,
        totalDuration,
        totalCalories,
        targetWorkouts,
        completedWorkoutsThisWeek,
        progressPercent: workoutProgressPercent,
      },
      recentLogs: workoutLogs.slice(0, 5),
    });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Member stats error:', error);
    return NextResponse.json({ error: 'An error occurred fetching member stats' }, { status: 500 });
  }
}

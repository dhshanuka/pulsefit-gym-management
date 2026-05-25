import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionOrThrow } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionOrThrow(req);
    const { date, duration, caloriesBurned, exercises } = await req.json();

    if (!date || !duration || !caloriesBurned) {
      return NextResponse.json(
        { error: 'Date, duration, and caloriesBurned are required' },
        { status: 400 }
      );
    }

    const newLog = await prisma.workoutLog.create({
      data: {
        userId: session.userId,
        date,
        duration: Number(duration),
        caloriesBurned: Number(caloriesBurned),
        exercises: exercises ? JSON.stringify(exercises) : '[]',
      },
    });

    return NextResponse.json(
      {
        message: 'Workout logged successfully!',
        log: newLog,
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Workout log error:', error);
    return NextResponse.json({ error: 'An error occurred logging your workout' }, { status: 500 });
  }
}

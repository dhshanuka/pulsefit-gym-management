import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, requireAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    
    const classes = await prisma.class.findMany({
      include: {
        trainer: true,
        bookings: {
          where: { status: 'CONFIRMED' },
          select: {
            id: true,
            userId: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const formattedClasses = classes.map((cls) => {
      const currentBookingsCount = cls.bookings.length;
      const isBookedByCurrentUser = session 
        ? cls.bookings.some((b) => b.userId === session.userId) 
        : false;

      // Extract raw bookings data
      const { bookings, ...classDetails } = cls;

      return {
        ...classDetails,
        currentBookings: currentBookingsCount,
        isBooked: isBookedByCurrentUser,
      };
    });

    return NextResponse.json({ classes: formattedClasses });
  } catch (error) {
    console.error('Fetch classes error:', error);
    return NextResponse.json({ error: 'An error occurred fetching classes' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin(req);
    const { name, description, duration, time, trainerId, capacity } = await req.json();

    if (!name || !description || !duration || !time || !trainerId) {
      return NextResponse.json(
        { error: 'Name, description, duration, time, and trainerId are required' },
        { status: 400 }
      );
    }

    const newClass = await prisma.class.create({
      data: {
        name,
        description,
        duration: Number(duration),
        time,
        trainerId,
        capacity: capacity ? Number(capacity) : 20,
      },
      include: {
        trainer: true,
      },
    });

    return NextResponse.json(
      {
        message: 'Class scheduled successfully',
        class: newClass,
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Create class error:', error);
    return NextResponse.json({ error: 'An error occurred scheduling class' }, { status: 500 });
  }
}

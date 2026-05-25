import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionOrThrow } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionOrThrow(req);
    const { classId } = await req.json();

    if (!classId) {
      return NextResponse.json({ error: 'Class ID is required' }, { status: 400 });
    }

    // 1. Fetch user to verify active membership
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
    });

    if (!user || user.membershipStatus !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'You must have an ACTIVE membership to book a class. Please contact the administrator.' },
        { status: 403 }
      );
    }

    // 2. Fetch class with existing bookings to check capacity
    const targetClass = await prisma.class.findUnique({
      where: { id: classId },
      include: {
        bookings: {
          where: { status: 'CONFIRMED' },
        },
      },
    });

    if (!targetClass) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 });
    }

    // 3. Check if already booked
    const alreadyBooked = targetClass.bookings.some((b) => b.userId === session.userId);
    if (alreadyBooked) {
      return NextResponse.json({ error: 'You are already registered for this class' }, { status: 400 });
    }

    // 4. Check capacity
    if (targetClass.bookings.length >= targetClass.capacity) {
      return NextResponse.json({ error: 'Class is already at full capacity' }, { status: 400 });
    }

    // 5. Create or update booking (upsert to handle pre-existing CANCELLED bookings)
    const booking = await prisma.booking.upsert({
      where: {
        userId_classId: {
          userId: session.userId,
          classId: classId,
        },
      },
      create: {
        userId: session.userId,
        classId: classId,
        status: 'CONFIRMED',
      },
      update: {
        status: 'CONFIRMED',
      },
    });

    return NextResponse.json(
      {
        message: 'Class booked successfully!',
        booking,
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Booking class error:', error);
    return NextResponse.json({ error: 'An error occurred booking the class' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSessionOrThrow(req);
    const { classId } = await req.json();

    if (!classId) {
      return NextResponse.json({ error: 'Class ID is required' }, { status: 400 });
    }

    // Update status to CANCELLED instead of deleting to keep history, or delete physically.
    // Let's delete physically so the unique index remains reusable or we can update status to CANCELLED.
    // Wait, since we have a unique constraint @@unique([userId, classId]), if we delete it physically, it's very easy to book again!
    // If we update status to CANCELLED, we must handle it in the POST upsert (which we did!).
    // Let's delete physically to keep it simple and clean:
    const deleted = await prisma.booking.delete({
      where: {
        userId_classId: {
          userId: session.userId,
          classId: classId,
        },
      },
    });

    return NextResponse.json({
      message: 'Booking cancelled successfully',
      booking: deleted,
    });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Cancel booking error:', error);
    return NextResponse.json({ error: 'An error occurred cancelling your booking' }, { status: 500 });
  }
}

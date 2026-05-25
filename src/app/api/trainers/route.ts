import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const trainers = await prisma.trainer.findMany({
      orderBy: { name: 'asc' },
    });
    return NextResponse.json({ trainers });
  } catch (error) {
    console.error('Fetch trainers error:', error);
    return NextResponse.json({ error: 'An error occurred fetching trainers' }, { status: 500 });
  }
}

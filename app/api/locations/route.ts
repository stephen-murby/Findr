import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth';
import { logError } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { locationSchema } from '@/lib/validation/event';

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  const json = await request.json();
  const parsed = locationSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const location = await prisma.location.create({
      data: parsed.data
    });

    return NextResponse.json({ location }, { status: 201 });
  } catch (error) {
    logError('Failed to create location', error);
    return NextResponse.json({ error: 'Failed to create location' }, { status: 500 });
  }
}

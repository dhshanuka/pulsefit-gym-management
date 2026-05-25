import { SignJWT, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'pulsefit-super-secret-key-123456789-aura-fitness'
);

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
}

export async function encrypt(payload: JWTPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);
}

export async function decrypt(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      algorithms: ['HS256'],
    });
    return payload as unknown as JWTPayload;
  } catch (error) {
    return null;
  }
}

export async function getSession(req: NextRequest): Promise<JWTPayload | null> {
  const token = req.cookies.get('session')?.value;
  if (!token) return null;
  return await decrypt(token);
}

export function setSessionCookie(res: NextResponse, token: string) {
  res.cookies.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 1 day
    path: '/',
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set('session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0, // Expire immediately
    path: '/',
  });
}

export async function getSessionOrThrow(req: NextRequest) {
  const session = await getSession(req);
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session;
}

export async function requireAdmin(req: NextRequest) {
  const session = await getSessionOrThrow(req);
  if (session.role !== 'ADMIN') {
    throw new Error('Forbidden');
  }
  return session;
}

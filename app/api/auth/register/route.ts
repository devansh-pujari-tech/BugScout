import { NextRequest, NextResponse } from 'next/server';
import { createUser, isValidEmail } from '@/lib/user-store';
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password } = body ?? {};

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { error: 'Full name, email, and password are required.' },
        { status: 400 }
      );
    }

    if (name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Full name must be at least 2 characters.' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email.trim())) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const user = await createUser({
      name: name.trim(),
      email: email.trim(),
      password,
      role: 'developer',
    });

    const { token, maxAge } = await signSessionToken(user, true);
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(maxAge));
    return res;
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      'code' in error &&
      (error as Error & { code?: string }).code === 'EMAIL_EXISTS'
    ) {
      return NextResponse.json(
        { error: 'An account with this email is already registered.' },
        { status: 409 }
      );
    }
    const message = error instanceof Error ? error.message : 'Registration failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
